'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Trash2, Save, Send, MessageCircle, ArrowLeft, Search, Package } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency, generateInvoiceNumber, TAX_RATES, UNITS } from '@/lib/constants'
import type { Tables } from '@/types/database'
import { toast } from 'sonner'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface InvoiceLineItem {
  id: string
  item_id: string | null
  item_name: string
  hsn_code: string
  quantity: number
  unit: string
  rate: number
  discount: number
  discount_type: 'percentage' | 'amount'
  tax_rate: number
  saveToInventory: boolean
  stock_available?: number
}

const generateId = () => `line-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

const calculateLineTotal = (item: InvoiceLineItem) => {
  const baseAmount = item.quantity * item.rate
  const discountValue = item.discount_type === 'percentage' 
    ? (baseAmount * item.discount) / 100 
    : item.discount
  const taxableAmount = baseAmount - discountValue
  const taxAmount = (taxableAmount * item.tax_rate) / 100
  return taxableAmount + taxAmount
}

const calculateLineTax = (item: InvoiceLineItem, isInterState: boolean) => {
  const baseAmount = item.quantity * item.rate
  const discountValue = item.discount_type === 'percentage' 
    ? (baseAmount * item.discount) / 100 
    : item.discount
  const taxableAmount = baseAmount - discountValue
  const taxAmount = (taxableAmount * item.tax_rate) / 100
  
  if (isInterState) {
    return { cgst: 0, sgst: 0, igst: taxAmount }
  }
  return { cgst: taxAmount / 2, sgst: taxAmount / 2, igst: 0 }
}

export default function CreateInvoicePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [parties, setParties] = useState<Tables<'parties'>[]>([])
  const [inventoryItems, setInventoryItems] = useState<Tables<'items'>[]>([])
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [selectedParty, setSelectedParty] = useState<Tables<'parties'> | null>(null)
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0])
  const [dueDate, setDueDate] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [terms, setTerms] = useState('')
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([])
  const businessStateCode = '27'

  const searchInputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    fetchParties()
    fetchInventoryItems()
    generateNumber()
  }, [])

  async function fetchParties() {
    const { data } = await supabase
      .from('parties')
      .select('*')
      .eq('is_active', true)
      .order('name')
    setParties(data || [])
  }

  async function fetchInventoryItems() {
    const { data } = await supabase
      .from('items')
      .select('*')
      .eq('is_active', true)
      .order('name')
    setInventoryItems(data || [])
  }

  async function generateNumber() {
    const { count } = await supabase
      .from('invoices')
      .select('*', { count: 'exact', head: true })
      .eq('invoice_type', 'sales')
    setInvoiceNumber(generateInvoiceNumber('sales', count || 0))
  }

  const handlePartyChange = (partyId: string) => {
    const selected = parties.find((p) => p.id === partyId)
    setSelectedParty(selected || null)
  }

  const handleAddLine = () => {
    const newLine: InvoiceLineItem = {
      id: generateId(),
      item_id: null,
      item_name: '',
      hsn_code: '',
      quantity: 1,
      unit: 'PCS',
      rate: 0,
      discount: 0,
      discount_type: 'amount',
      tax_rate: 18,
      saveToInventory: false,
    }
    setLineItems([...lineItems, newLine])
    setTimeout(() => {
      const idx = lineItems.length
      searchInputRefs.current[idx]?.focus()
    }, 100)
  }

  const handleRemoveLine = (id: string) => {
    setLineItems(lineItems.filter((line) => line.id !== id))
  }

  const handleLineChange = (id: string, updates: Partial<InvoiceLineItem>) => {
    setLineItems(lineItems.map((line) => 
      line.id === id ? { ...line, ...updates } : line
    ))
  }

  const handleSelectInventoryItem = (lineId: string, inventoryItem: Tables<'items'>) => {
    handleLineChange(lineId, {
      item_id: inventoryItem.id,
      item_name: inventoryItem.name,
      hsn_code: inventoryItem.hsn_code || '',
      rate: inventoryItem.sale_price,
      tax_rate: inventoryItem.tax_rate,
      unit: inventoryItem.unit,
      stock_available: inventoryItem.stock_quantity,
      saveToInventory: false,
    })
  }

  const handleItemNameChange = (lineId: string, value: string) => {
    const line = lineItems.find((l) => l.id === lineId)
    if (line?.item_id) {
      handleLineChange(lineId, { 
        item_id: null, 
        item_name: value,
        hsn_code: '',
        rate: 0,
        tax_rate: 18,
        stock_available: undefined,
      })
    } else {
      handleLineChange(lineId, { item_name: value })
    }
  }

  const isInterState = selectedParty?.state_code !== businessStateCode

  const calculations = useMemo(() => {
    let subtotal = 0
    let cgst = 0
    let sgst = 0
    let igst = 0

    lineItems.forEach((item) => {
      const baseAmount = item.quantity * item.rate
      const discountValue = item.discount_type === 'percentage' 
        ? (baseAmount * item.discount) / 100 
        : item.discount
      const taxableAmount = baseAmount - discountValue
      subtotal += taxableAmount
      
      const tax = calculateLineTax(item, isInterState)
      cgst += tax.cgst
      sgst += tax.sgst
      igst += tax.igst
    })

    const grandTotal = subtotal + cgst + sgst + igst
    const roundOff = Math.round(grandTotal) - grandTotal

    return { subtotal, cgst, sgst, igst, grandTotal, roundOff }
  }, [lineItems, isInterState])

  const validateInvoice = () => {
    if (!selectedParty) {
      toast.error('Please select a party')
      return false
    }
    if (lineItems.length === 0) {
      toast.error('Please add at least one item')
      return false
    }
    for (const item of lineItems) {
      if (!item.item_name.trim()) {
        toast.error('Please fill in all item names')
        return false
      }
      if (item.quantity <= 0) {
        toast.error(`Quantity must be greater than 0 for ${item.item_name}`)
        return false
      }
      if (item.rate < 0) {
        toast.error(`Rate cannot be negative for ${item.item_name}`)
        return false
      }
    }
    return true
  }

  const handleSave = async (status: 'draft' | 'sent' = 'draft') => {
    if (!validateInvoice()) return

    setIsSaving(true)

    try {
      const newItemsToCreate = lineItems.filter(
        (item) => !item.item_id && item.saveToInventory && item.item_name.trim()
      )
      const createdItemsMap: Record<string, string> = {}

      if (newItemsToCreate.length > 0) {
        const newItems = newItemsToCreate.map((item) => ({
          name: item.item_name,
          hsn_code: item.hsn_code || null,
          unit: item.unit,
          sale_price: item.rate,
          purchase_price: item.rate * 0.8,
          tax_rate: item.tax_rate,
          stock_quantity: 0,
          low_stock_alert: 10,
          user_id: user?.id,
        }))

        const { data: createdItems, error: createError } = await supabase
          .from('items')
          .insert(newItems)
          .select()

        if (createError) throw createError

        createdItems?.forEach((created, idx) => {
          const originalItem = newItemsToCreate[idx]
          createdItemsMap[originalItem.id] = created.id
        })

        toast.success(`${createdItems?.length} new item(s) added to inventory`)
      }

      const invoiceData = {
        invoice_number: invoiceNumber,
        invoice_type: 'sales' as const,
        party_id: selectedParty!.id,
        party_name: selectedParty!.name,
        party_address: selectedParty!.billing_address,
        party_gst: selectedParty!.gst_number,
        party_state: selectedParty!.state,
        party_state_code: selectedParty!.state_code,
        invoice_date: invoiceDate,
        due_date: dueDate,
        subtotal: calculations.subtotal,
        cgst_amount: calculations.cgst,
        sgst_amount: calculations.sgst,
        igst_amount: calculations.igst,
        total_tax: calculations.cgst + calculations.sgst + calculations.igst,
        round_off: calculations.roundOff,
        grand_total: Math.round(calculations.grandTotal),
        balance_due: Math.round(calculations.grandTotal),
        notes,
        terms,
        status,
        user_id: user?.id,
      }

      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert([invoiceData])
        .select()
        .single()

      if (invoiceError) throw invoiceError

      const invoiceItemsData = lineItems.map((item) => {
        const tax = calculateLineTax(item, isInterState)
        const finalItemId = createdItemsMap[item.id] || item.item_id
        return {
          invoice_id: invoice.id,
          item_id: finalItemId,
          item_name: item.item_name,
          hsn_code: item.hsn_code,
          quantity: item.quantity,
          unit: item.unit,
          rate: item.rate,
          discount: item.discount,
          discount_type: item.discount_type,
          tax_rate: item.tax_rate,
          cgst_amount: tax.cgst,
          sgst_amount: tax.sgst,
          igst_amount: tax.igst,
          total: calculateLineTotal(item),
          user_id: user?.id,
        }
      })

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(invoiceItemsData)

      if (itemsError) throw itemsError

      const itemsToDecrement = lineItems.filter((item) => item.item_id || createdItemsMap[item.id])
      
      for (const item of itemsToDecrement) {
        const itemId = createdItemsMap[item.id] || item.item_id
        if (!itemId) continue

        const { error: updateError } = await supabase.rpc('decrement_stock', {
          p_item_id: itemId,
          p_quantity: item.quantity,
        })

        if (updateError) {
          const { error: fallbackError } = await supabase
            .from('items')
            .update({ 
              stock_quantity: Math.max(0, (item.stock_available || 0) - item.quantity) 
            })
            .eq('id', itemId)
          
          if (fallbackError) {
            console.error('Failed to update stock for item:', itemId, fallbackError)
          }
        }
      }

      toast.success(`Invoice ${status === 'sent' ? 'created and sent' : 'saved'} successfully!`)
      
      setLineItems([])
      setSelectedParty(null)
      setNotes('')
      setTerms('')
      generateNumber()
      fetchInventoryItems()
      
      router.push('/dashboard/invoices')
    } catch (error) {
      toast.error('Failed to save invoice')
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleWhatsAppShare = () => {
    if (!selectedParty?.phone) {
      toast.error('Party phone number not available')
      return
    }
    const message = `Dear ${selectedParty.name},\n\nYour invoice ${invoiceNumber} for ${formatCurrency(Math.round(calculations.grandTotal))} has been generated.\n\nThank you for your business!\n\n- BizMate`
    const url = `https://wa.me/91${selectedParty.phone}?text=${encodeURIComponent(message)}`
    window.parent.postMessage({ type: "OPEN_EXTERNAL_URL", data: { url } }, "*")
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/invoices">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Create Invoice</h1>
              <p className="text-sm text-muted-foreground font-mono-nums">{invoiceNumber}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleSave('draft')} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              Save Draft
            </Button>
            <Button onClick={() => handleSave('sent')} disabled={isSaving}>
              <Send className="mr-2 h-4 w-4" />
              Save & Send
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 border shadow-none">
            <CardHeader className="pb-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Party *</Label>
                  <Select value={selectedParty?.id || ''} onValueChange={handlePartyChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select party" />
                    </SelectTrigger>
                    <SelectContent>
                      {parties.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} ({p.party_type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedParty && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {selectedParty.billing_address && <p>{selectedParty.billing_address}</p>}
                      <p>{selectedParty.city && `${selectedParty.city}, `}{selectedParty.state} ({selectedParty.state_code})</p>
                      {selectedParty.gst_number && <p>GSTIN: {selectedParty.gst_number}</p>}
                    </div>
                  )}
                </div>
                <div className="grid gap-2 grid-cols-2">
                  <div className="space-y-2">
                    <Label>Invoice Date</Label>
                    <Input
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Input
                      type="date"
                      value={dueDate || ''}
                      onChange={(e) => setDueDate(e.target.value || null)}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[280px]">Item</TableHead>
                      <TableHead className="w-[80px]">Qty</TableHead>
                      <TableHead className="w-[100px]">Rate</TableHead>
                      <TableHead className="w-[80px]">Tax %</TableHead>
                      <TableHead className="w-[100px] text-right">Amount</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lineItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No items added. Click &quot;Add Item&quot; to begin.
                        </TableCell>
                      </TableRow>
                    ) : (
                      lineItems.map((item, index) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Popover>
                              <PopoverTrigger asChild>
                                <div className="relative">
                                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                  <Input
                                    ref={(el) => { searchInputRefs.current[index] = el }}
                                    placeholder="Search or type item name..."
                                    value={item.item_name}
                                    onChange={(e) => handleItemNameChange(item.id, e.target.value)}
                                    className="pl-8"
                                  />
                                </div>
                              </PopoverTrigger>
                              <PopoverContent className="w-[300px] p-0" align="start">
                                <Command>
                                  <CommandInput placeholder="Search inventory..." />
                                  <CommandList>
                                    <CommandEmpty>
                                      <div className="p-2 text-sm text-muted-foreground">
                                        No items found. Type to add custom item.
                                      </div>
                                    </CommandEmpty>
                                    <CommandGroup heading="Inventory Items">
                                      {inventoryItems
                                        .filter((inv) => 
                                          inv.name.toLowerCase().includes(item.item_name.toLowerCase()) ||
                                          inv.item_code?.toLowerCase().includes(item.item_name.toLowerCase())
                                        )
                                        .slice(0, 10)
                                        .map((inv) => (
                                          <CommandItem
                                            key={inv.id}
                                            onSelect={() => handleSelectInventoryItem(item.id, inv)}
                                            className="cursor-pointer"
                                          >
                                            <div className="flex flex-col w-full">
                                              <div className="flex justify-between">
                                                <span className="font-medium">{inv.name}</span>
                                                <span className="font-mono-nums text-sm">{formatCurrency(inv.sale_price)}</span>
                                              </div>
                                              <div className="flex justify-between text-xs text-muted-foreground">
                                                <span>{inv.unit} | {inv.tax_rate}% GST</span>
                                                <span className={inv.stock_quantity <= inv.low_stock_alert ? 'text-amber-600' : ''}>
                                                  Stock: {inv.stock_quantity}
                                                </span>
                                              </div>
                                            </div>
                                          </CommandItem>
                                        ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                            {item.item_id && (
                              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                <Package className="h-3 w-3" />
                                From inventory (Stock: {item.stock_available})
                              </p>
                            )}
                            {!item.item_id && item.item_name && (
                              <div className="flex items-center gap-2 mt-2">
                                <Checkbox
                                  id={`save-${item.id}`}
                                  checked={item.saveToInventory}
                                  onCheckedChange={(checked) => 
                                    handleLineChange(item.id, { saveToInventory: !!checked })
                                  }
                                />
                                <Label htmlFor={`save-${item.id}`} className="text-xs text-muted-foreground cursor-pointer">
                                  Save to Inventory
                                </Label>
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0.001"
                              step="0.001"
                              className="w-20 font-mono-nums"
                              value={item.quantity}
                              onChange={(e) => handleLineChange(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              className="w-24 font-mono-nums"
                              value={item.rate}
                              onChange={(e) => handleLineChange(item.id, { rate: parseFloat(e.target.value) || 0 })}
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={item.tax_rate.toString()}
                              onValueChange={(v) => handleLineChange(item.id, { tax_rate: parseFloat(v) })}
                            >
                              <SelectTrigger className="w-20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {TAX_RATES.map((rate) => (
                                  <SelectItem key={rate} value={rate.toString()}>
                                    {rate}%
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right font-mono-nums font-medium">
                            {formatCurrency(calculateLineTotal(item))}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveLine(item.id)}
                            >
                              <Trash2 className="h-4 w-4 text-primary" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <Button variant="outline" className="mt-4 gap-2" onClick={handleAddLine}>
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="border shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-mono-nums">{formatCurrency(calculations.subtotal)}</span>
                </div>
                {!isInterState ? (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">CGST</span>
                      <span className="font-mono-nums">{formatCurrency(calculations.cgst)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">SGST</span>
                      <span className="font-mono-nums">{formatCurrency(calculations.sgst)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">IGST</span>
                    <span className="font-mono-nums">{formatCurrency(calculations.igst)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Round Off</span>
                  <span className="font-mono-nums">{formatCurrency(calculations.roundOff)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-semibold">
                    <span>Grand Total</span>
                    <span className="text-lg font-mono-nums text-primary">
                      {formatCurrency(Math.round(calculations.grandTotal))}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Additional Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    placeholder="Add any notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Terms & Conditions</Label>
                  <Textarea
                    placeholder="Payment terms, delivery terms..."
                    value={terms}
                    onChange={(e) => setTerms(e.target.value)}
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            {selectedParty && (
              <Button variant="outline" className="w-full gap-2" onClick={handleWhatsAppShare}>
                <MessageCircle className="h-4 w-4" />
                Share via WhatsApp
              </Button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
