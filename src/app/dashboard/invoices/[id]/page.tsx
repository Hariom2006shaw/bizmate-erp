'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  ArrowLeft, 
  Download, 
  MessageCircle, 
  Printer,
  Edit,
  MoreVertical,
  Send,
  Copy,
  Share2
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatCurrency, formatDate } from '@/lib/constants'
import type { Tables } from '@/types/database'
import { usePDFGenerator } from '@/hooks/usePDFGenerator'
import { toast } from 'sonner'

export default function InvoiceViewPage() {
  const params = useParams()
  const router = useRouter()
  const invoiceId = params.id as string
  
  const [invoice, setInvoice] = useState<Tables<'invoices'> | null>(null)
  const [invoiceItems, setInvoiceItems] = useState<Tables<'invoice_items'>[]>([])
  const [businessSettings, setBusinessSettings] = useState<Tables<'business_settings'> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  
  const { generatePDF, shareInvoice, numberToWords } = usePDFGenerator()

  useEffect(() => {
    fetchInvoiceData()
    fetchBusinessSettings()
  }, [invoiceId])

  async function fetchInvoiceData() {
    setIsLoading(true)
    
    const { data: invoiceData, error: invoiceError } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', invoiceId)
      .single()
    
    if (invoiceError || !invoiceData) {
      toast.error('Invoice not found')
      router.push('/dashboard/invoices')
      return
    }
    
    setInvoice(invoiceData)
    
    const { data: itemsData } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', invoiceId)
      .order('created_at')
    
    setInvoiceItems(itemsData || [])
    setIsLoading(false)
  }

  async function fetchBusinessSettings() {
    const { data } = await supabase
      .from('business_settings')
      .select('*')
      .limit(1)
      .single()
    
    setBusinessSettings(data)
  }

  const prepareInvoiceData = () => {
    if (!invoice) return null
    
    return {
      invoice_number: invoice.invoice_number,
      invoice_type: invoice.invoice_type,
      invoice_date: invoice.invoice_date,
      due_date: invoice.due_date,
      party_name: invoice.party_name,
      party_address: invoice.party_address,
      party_gst: invoice.party_gst,
      party_state: invoice.party_state,
      party_state_code: invoice.party_state_code,
      subtotal: invoice.subtotal,
      discount_amount: invoice.discount_amount,
      cgst_amount: invoice.cgst_amount,
      sgst_amount: invoice.sgst_amount,
      igst_amount: invoice.igst_amount,
      total_tax: invoice.total_tax,
      round_off: invoice.round_off,
      grand_total: invoice.grand_total,
      notes: invoice.notes,
      terms: invoice.terms,
      items: invoiceItems.map(item => ({
        item_name: item.item_name,
        hsn_code: item.hsn_code,
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        discount: item.discount,
        discount_type: item.discount_type as 'percentage' | 'amount',
        tax_rate: item.tax_rate,
        cgst_amount: item.cgst_amount,
        sgst_amount: item.sgst_amount,
        igst_amount: item.igst_amount,
        total: item.total,
      })),
    }
  }

  const prepareBusinessData = () => {
    if (!businessSettings) {
      return {
        business_name: 'Your Business',
        state: 'Maharashtra',
      }
    }
    
    return {
      business_name: businessSettings.business_name,
      gst_number: businessSettings.gst_number,
      pan_number: businessSettings.pan_number,
      address: businessSettings.address,
      city: businessSettings.city,
      state: businessSettings.state,
      state_code: businessSettings.state_code,
      pincode: businessSettings.pincode,
      phone: businessSettings.phone,
      email: businessSettings.email,
      logo_url: businessSettings.logo_url,
      bank_name: businessSettings.bank_name,
      account_number: businessSettings.account_number,
      ifsc_code: businessSettings.ifsc_code,
      upi_id: businessSettings.upi_id,
      terms_and_conditions: businessSettings.terms_and_conditions,
    }
  }

  const handleDownloadPDF = () => {
    const invoiceData = prepareInvoiceData()
    const businessData = prepareBusinessData()
    
    if (!invoiceData) {
      toast.error('Invoice data not available')
      return
    }

    setIsGenerating(true)

    try {
      generatePDF(invoiceData, businessData)
      toast.success('PDF downloaded successfully')
    } catch (error) {
      toast.error('Failed to generate PDF')
      console.error(error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleWhatsAppShare = () => {
    const invoiceData = prepareInvoiceData()
    const businessData = prepareBusinessData()
    
    if (!invoiceData) return
    
    shareInvoice(invoiceData, businessData, 'whatsapp')
  }

  const handleNativeShare = async () => {
    const invoiceData = prepareInvoiceData()
    const businessData = prepareBusinessData()
    
    if (!invoiceData) return
    
    const result = await shareInvoice(invoiceData, businessData, 'native')
    if (result?.message) {
      toast.success(result.message)
    }
  }

  const handleCopyLink = async () => {
    const invoiceData = prepareInvoiceData()
    const businessData = prepareBusinessData()
    
    if (!invoiceData) return
    
    const result = await shareInvoice(invoiceData, businessData, 'copy')
    if (result?.success) {
      toast.success(result.message || 'Copied to clipboard!')
    } else {
      toast.error(result?.message || 'Failed to copy')
    }
  }

  const isInterState = invoice?.igst_amount && invoice.igst_amount > 0

  const statusColors = {
    draft: 'bg-gray-100 text-gray-700 border-gray-200',
    sent: 'bg-blue-50 text-blue-700 border-blue-200',
    accepted: 'bg-green-50 text-green-700 border-green-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
  }

  const paymentColors = {
    unpaid: 'bg-red-50 text-red-700 border-red-200',
    partial: 'bg-amber-50 text-amber-700 border-amber-200',
    paid: 'bg-green-50 text-green-700 border-green-200',
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  if (!invoice) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <p className="text-gray-500">Invoice not found</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/invoices">
              <Button variant="ghost" size="icon" className="rounded-lg">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{invoice.invoice_number}</h1>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${statusColors[invoice.status]}`}>
                  {invoice.status}
                </span>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${paymentColors[invoice.payment_status]}`}>
                  {invoice.payment_status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">{formatDate(invoice.invoice_date)}</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="gap-2 bg-red-600 hover:bg-red-700 h-10 px-4 rounded-lg shadow-sm flex-1 sm:flex-none"
            >
              <Download className="h-4 w-4" />
              {isGenerating ? 'Generating...' : 'Download PDF'}
            </Button>
            
            <Button variant="outline" className="gap-2 h-10 rounded-lg border-gray-200 flex-1 sm:flex-none" onClick={handleWhatsAppShare}>
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-10 w-10 rounded-lg border-gray-200">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem className="gap-2 h-10" onClick={handleNativeShare}>
                  <Share2 className="h-4 w-4" />
                  Share
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 h-10" onClick={handleCopyLink}>
                  <Copy className="h-4 w-4" />
                  Copy Link
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 h-10">
                  <Edit className="h-4 w-4" />
                  Edit Invoice
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 h-10">
                  <Printer className="h-4 w-4" />
                  Print Invoice
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 h-10">
                  <Send className="h-4 w-4" />
                  Send Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <Card className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
          <div className="bg-red-600 h-2"></div>
          <CardContent className="p-4 md:p-6 lg:p-8">
            <div className="flex flex-col md:flex-row md:justify-between gap-6 mb-8">
              <div>
                <h2 className="text-lg md:text-xl font-bold text-gray-900">{businessSettings?.business_name || 'Your Business'}</h2>
                {businessSettings?.address && <p className="text-sm text-gray-600 mt-1">{businessSettings.address}</p>}
                {businessSettings?.city && (
                  <p className="text-sm text-gray-600">
                    {businessSettings.city}, {businessSettings.state} {businessSettings.pincode}
                  </p>
                )}
                {businessSettings?.gst_number && (
                  <p className="text-sm font-medium text-gray-700 mt-2">GSTIN: {businessSettings.gst_number}</p>
                )}
                {businessSettings?.phone && <p className="text-sm text-gray-600">Phone: {businessSettings.phone}</p>}
              </div>
              
              <div className="text-left md:text-right">
                <h3 className="text-lg font-bold text-red-600 uppercase tracking-wide">
                  {invoice.invoice_type === 'sales' ? 'Tax Invoice' : invoice.invoice_type.replace('_', ' ')}
                </h3>
                <p className="text-sm text-gray-600 mt-2">Invoice No: <span className="font-mono-nums font-medium text-gray-900">{invoice.invoice_number}</span></p>
                <p className="text-sm text-gray-600">Date: <span className="font-medium text-gray-900">{formatDate(invoice.invoice_date)}</span></p>
                {invoice.due_date && (
                  <p className="text-sm text-gray-600">Due Date: <span className="font-medium text-gray-900">{formatDate(invoice.due_date)}</span></p>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-4 max-w-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Bill To</p>
                <h4 className="text-base font-semibold text-gray-900">{invoice.party_name || 'Cash Sale'}</h4>
                {invoice.party_address && <p className="text-sm text-gray-600 mt-1">{invoice.party_address}</p>}
                {invoice.party_state && (
                  <p className="text-sm text-gray-600">{invoice.party_state} ({invoice.party_state_code})</p>
                )}
                {invoice.party_gst && (
                  <p className="text-sm font-medium text-gray-700 mt-2">GSTIN: {invoice.party_gst}</p>
                )}
              </div>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider rounded-l-lg">#</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Item</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">HSN</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Qty</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Rate</th>
                    {!isInterState ? (
                      <>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">CGST</th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">SGST</th>
                      </>
                    ) : (
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">IGST</th>
                    )}
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider rounded-r-lg">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoiceItems.map((item, index) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm text-gray-600">{index + 1}</td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-900">{item.item_name}</td>
                      <td className="px-4 py-4 text-sm text-gray-600 font-mono-nums">{item.hsn_code || '-'}</td>
                      <td className="px-4 py-4 text-sm text-center text-gray-700 font-mono-nums">
                        {item.quantity} <span className="text-gray-500">{item.unit}</span>
                      </td>
                      <td className="px-4 py-4 text-sm text-right font-mono-nums text-gray-900">{formatCurrency(item.rate)}</td>
                      {!isInterState ? (
                        <>
                          <td className="px-4 py-4 text-sm text-center text-gray-600 font-mono-nums">{(item.tax_rate / 2).toFixed(1)}%</td>
                          <td className="px-4 py-4 text-sm text-center text-gray-600 font-mono-nums">{(item.tax_rate / 2).toFixed(1)}%</td>
                        </>
                      ) : (
                        <td className="px-4 py-4 text-sm text-center text-gray-600 font-mono-nums">{item.tax_rate}%</td>
                      )}
                      <td className="px-4 py-4 text-sm text-right font-mono-nums font-medium text-gray-900">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3">
              {invoiceItems.map((item, index) => (
                <div key={item.id} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{item.item_name}</p>
                      {item.hsn_code && <p className="text-xs text-gray-500 font-mono-nums">HSN: {item.hsn_code}</p>}
                    </div>
                    <span className="text-sm font-bold font-mono-nums text-gray-900 ml-2">{formatCurrency(item.total)}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-gray-500">Qty</p>
                      <p className="font-medium font-mono-nums">{item.quantity} {item.unit}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Rate</p>
                      <p className="font-medium font-mono-nums">{formatCurrency(item.rate)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Tax</p>
                      <p className="font-medium font-mono-nums">{item.tax_rate}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col md:flex-row md:justify-between gap-6 mt-8 pt-6 border-t border-gray-200">
              <div className="max-w-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Amount in Words</p>
                <p className="text-sm text-gray-700 font-medium">
                  {numberToWords(invoice.grand_total)}
                </p>
                
                {(businessSettings?.bank_name || businessSettings?.account_number) && (
                  <div className="mt-6 bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Bank Details</p>
                    {businessSettings.bank_name && <p className="text-sm text-gray-700">Bank: {businessSettings.bank_name}</p>}
                    {businessSettings.account_number && <p className="text-sm text-gray-700">A/C No: {businessSettings.account_number}</p>}
                    {businessSettings.ifsc_code && <p className="text-sm text-gray-700">IFSC: {businessSettings.ifsc_code}</p>}
                    {businessSettings.upi_id && <p className="text-sm text-gray-700">UPI: {businessSettings.upi_id}</p>}
                  </div>
                )}
              </div>
              
              <div className="w-full md:w-72 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-mono-nums text-gray-900">{formatCurrency(invoice.subtotal)}</span>
                </div>
                {invoice.discount_amount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Discount</span>
                    <span className="font-mono-nums text-green-600">-{formatCurrency(invoice.discount_amount)}</span>
                  </div>
                )}
                {!isInterState ? (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">CGST</span>
                      <span className="font-mono-nums text-gray-900">{formatCurrency(invoice.cgst_amount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">SGST</span>
                      <span className="font-mono-nums text-gray-900">{formatCurrency(invoice.sgst_amount)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">IGST</span>
                    <span className="font-mono-nums text-gray-900">{formatCurrency(invoice.igst_amount)}</span>
                  </div>
                )}
                {invoice.round_off !== 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Round Off</span>
                    <span className="font-mono-nums text-gray-900">{formatCurrency(invoice.round_off)}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-base font-semibold text-gray-900">Grand Total</span>
                    <span className="text-lg font-bold font-mono-nums text-red-600">{formatCurrency(invoice.grand_total)}</span>
                  </div>
                </div>
                {invoice.balance_due > 0 && (
                  <div className="flex justify-between text-sm bg-red-50 rounded-lg p-3 -mx-1">
                    <span className="text-red-700 font-medium">Balance Due</span>
                    <span className="font-mono-nums font-bold text-red-700">{formatCurrency(invoice.balance_due)}</span>
                  </div>
                )}
              </div>
            </div>

            {invoice.terms && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Terms & Conditions</p>
                <p className="text-sm text-gray-600">{invoice.terms}</p>
              </div>
            )}

            <div className="mt-12 flex justify-end">
              <div className="text-center">
                <div className="border-t border-gray-300 w-40 pt-2">
                  <p className="text-sm text-gray-500">Authorized Signatory</p>
                </div>
              </div>
            </div>
          </CardContent>
          <div className="bg-red-600 h-1"></div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
