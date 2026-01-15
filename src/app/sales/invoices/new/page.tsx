'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { Textarea } from '@/components/ui/textarea'
import { Plus, Trash2, Save, Send, MessageCircle, ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatCurrency, INDIAN_STATES, generateInvoiceNumber, TAX_RATES, UNITS } from '@/lib/constants'
import type { Tables } from '@/types/database'
import { useInvoiceStore } from '@/store/invoice-store'
import { toast } from 'sonner'
import Link from 'next/link'

export default function NewSalesInvoicePage() {
  const [parties, setParties] = useState<Tables<'parties'>[]>([])
  const [allItems, setAllItems] = useState<Tables<'items'>[]>([])
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  
  const {
    items,
    party,
    invoiceDate,
    dueDate,
    notes,
    terms,
    addItem,
    updateItem,
    removeItem,
    setParty,
    setInvoiceDate,
    setDueDate,
    setNotes,
    setTerms,
    clearCart,
    getSubtotal,
    getTaxBreakdown,
    getGrandTotal,
    businessStateCode,
  } = useInvoiceStore()

  const inputRefs = useRef<(HTMLInputElement | null)[][]>([])

  useEffect(() => {
    fetchParties()
    fetchItems()
    generateNumber()
  }, [])

  async function fetchParties() {
    const { data } = await supabase
      .from('parties')
      .select('*')
      .eq('party_type', 'customer')
      .eq('is_active', true)
      .order('name')
    setParties(data || [])
  }

  async function fetchItems() {
    const { data } = await supabase
      .from('items')
      .select('*')
      .eq('is_active', true)
      .order('name')
    setAllItems(data || [])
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
    setParty(selected || null)
  }

  const handleAddItem = () => {
    addItem({
      item_id: null,
      item_name: '',
      hsn_code: '',
      batch_id: null,
      quantity: 1,
      unit: 'PCS',
      rate: 0,
      discount: 0,
      discount_type: 'amount',
      tax_rate: 0,
    })
  }

  const handleItemSelect = (index: number, itemId: string) => {
    const selected = allItems.find((i) => i.id === itemId)
    if (selected && items[index]) {
      updateItem(items[index].id, {
        item_id: selected.id,
        item_name: selected.name,
        hsn_code: selected.hsn_code || '',
        rate: selected.sale_price,
        tax_rate: selected.tax_rate,
        unit: selected.unit,
      })
    }
  }

  const handleKeyDown = useCallback((e: React.KeyboardEvent, rowIndex: number, colIndex: number) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault()
      const cols = 5
      const nextCol = (colIndex + 1) % cols
      const nextRow = nextCol === 0 ? rowIndex + 1 : rowIndex

      if (nextRow >= items.length && nextCol === 0) {
        handleAddItem()
        setTimeout(() => {
          inputRefs.current[nextRow]?.[0]?.focus()
        }, 100)
      } else if (inputRefs.current[nextRow]?.[nextCol]) {
        inputRefs.current[nextRow][nextCol]?.focus()
      }
    }
  }, [items.length])

  const setInputRef = (rowIndex: number, colIndex: number, el: HTMLInputElement | null) => {
    if (!inputRefs.current[rowIndex]) {
      inputRefs.current[rowIndex] = []
    }
    inputRefs.current[rowIndex][colIndex] = el
  }

  const subtotal = getSubtotal()
  const { cgst, sgst, igst } = getTaxBreakdown()
  const grandTotal = getGrandTotal()
  const isInterState = party?.state_code !== businessStateCode

  const handleSave = async (status: 'draft' | 'sent' = 'draft') => {
    if (!party) {
      toast.error('Please select a customer')
      return
    }
    if (items.length === 0) {
      toast.error('Please add at least one item')
      return
    }

    setIsSaving(true)

    try {
      const invoiceData = {
        invoice_number: invoiceNumber,
        invoice_type: 'sales' as const,
        party_id: party.id,
        party_name: party.name,
        party_address: party.billing_address,
        party_gst: party.gst_number,
        party_state: party.state,
        party_state_code: party.state_code,
        invoice_date: invoiceDate,
        due_date: dueDate,
        subtotal,
        cgst_amount: cgst,
        sgst_amount: sgst,
        igst_amount: igst,
        total_tax: cgst + sgst + igst,
        round_off: Math.round(grandTotal) - grandTotal,
        grand_total: Math.round(grandTotal),
        balance_due: Math.round(grandTotal),
        notes,
        terms,
        status,
      }

      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert([invoiceData])
        .select()
        .single()

      if (invoiceError) throw invoiceError

      const invoiceItems = items.map((item) => ({
        invoice_id: invoice.id,
        item_id: item.item_id,
        item_name: item.item_name,
        hsn_code: item.hsn_code,
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        discount: item.discount,
        discount_type: item.discount_type,
        tax_rate: item.tax_rate,
        cgst_amount: item.cgst_amount,
        sgst_amount: item.sgst_amount,
        igst_amount: item.igst_amount,
        total: item.total,
      }))

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(invoiceItems)

      if (itemsError) throw itemsError

      for (const item of items) {
        if (item.item_id) {
          await supabase.rpc('update_stock', {
            p_item_id: item.item_id,
            p_quantity: -item.quantity,
          }).catch(() => {
            // RPC may not exist, update directly
            supabase
              .from('items')
              .update({ 
                stock_quantity: allItems.find(i => i.id === item.item_id)!.stock_quantity - item.quantity 
              })
              .eq('id', item.item_id)
          })
        }
      }

      toast.success(`Invoice ${status === 'sent' ? 'created and sent' : 'saved'} successfully!`)
      clearCart()
      generateNumber()
    } catch (error) {
      toast.error('Failed to save invoice')
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleWhatsAppShare = () => {
    if (!party?.phone) {
      toast.error('Customer phone number not available')
      return
    }
    const message = `Dear ${party.name},\n\nYour invoice ${invoiceNumber} for ${formatCurrency(Math.round(grandTotal))} has been generated.\n\nThank you for your business!\n\n- BizMate`
    const url = `https://wa.me/91${party.phone}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/sales/invoices">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold">New Sales Invoice</h1>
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
          <Card className="lg:col-span-2">
            <CardHeader className="pb-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Customer *</Label>
                  <Select value={party?.id || ''} onValueChange={handlePartyChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {parties.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {party && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {party.billing_address && <p>{party.billing_address}</p>}
                      <p>{party.city && `${party.city}, `}{party.state} ({party.state_code})</p>
                      {party.gst_number && <p>GSTIN: {party.gst_number}</p>}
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
                      <TableHead className="w-[250px]">Item</TableHead>
                      <TableHead className="w-[80px]">Qty</TableHead>
                      <TableHead className="w-[100px]">Rate</TableHead>
                      <TableHead className="w-[80px]">Tax %</TableHead>
                      <TableHead className="w-[100px] text-right">Amount</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Select
                            value={item.item_id || 'custom'}
                            onValueChange={(v) => v !== 'custom' && handleItemSelect(index, v)}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select item" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="custom">Custom Item</SelectItem>
                              {allItems.map((i) => (
                                <SelectItem key={i.id} value={i.id}>
                                  {i.name} ({formatCurrency(i.sale_price)})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {!item.item_id && (
                            <Input
                              className="mt-1"
                              placeholder="Item name"
                              value={item.item_name}
                              onChange={(e) => updateItem(item.id, { item_name: e.target.value })}
                              ref={(el) => setInputRef(index, 0, el)}
                              onKeyDown={(e) => handleKeyDown(e, index, 0)}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0.001"
                            step="0.001"
                            className="w-20 font-mono-nums"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                            ref={(el) => setInputRef(index, 1, el)}
                            onKeyDown={(e) => handleKeyDown(e, index, 1)}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            className="w-24 font-mono-nums"
                            value={item.rate}
                            onChange={(e) => updateItem(item.id, { rate: parseFloat(e.target.value) || 0 })}
                            ref={(el) => setInputRef(index, 2, el)}
                            onKeyDown={(e) => handleKeyDown(e, index, 2)}
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={item.tax_rate.toString()}
                            onValueChange={(v) => updateItem(item.id, { tax_rate: parseFloat(v) })}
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
                          {formatCurrency(item.total)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Button variant="outline" className="mt-4 gap-2" onClick={handleAddItem}>
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Press Enter or Tab to move to next field
              </p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-mono-nums">{formatCurrency(subtotal)}</span>
                </div>
                {!isInterState ? (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">CGST</span>
                      <span className="font-mono-nums">{formatCurrency(cgst)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">SGST</span>
                      <span className="font-mono-nums">{formatCurrency(sgst)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">IGST</span>
                    <span className="font-mono-nums">{formatCurrency(igst)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Round Off</span>
                  <span className="font-mono-nums">{formatCurrency(Math.round(grandTotal) - grandTotal)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-semibold">
                    <span>Grand Total</span>
                    <span className="text-lg font-mono-nums">{formatCurrency(Math.round(grandTotal))}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Additional Details</CardTitle>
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

            {party && (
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
