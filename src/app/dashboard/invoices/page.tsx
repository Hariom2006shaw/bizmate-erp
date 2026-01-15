'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search, Eye, FileText, ChevronRight, Download } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatCurrency, formatDate } from '@/lib/constants'
import type { Tables } from '@/types/database'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function InvoicesPage() {
  const router = useRouter()
  const [invoices, setInvoices] = useState<Tables<'invoices'>[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchInvoices()
  }, [])

  async function fetchInvoices() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (!error) {
      setInvoices(data || [])
    }
    setIsLoading(false)
  }

  const filteredInvoices = invoices.filter(
    (inv) =>
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.party_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalSales = invoices.filter(i => i.invoice_type === 'sales').reduce((sum, inv) => sum + inv.grand_total, 0)
  const totalDue = invoices.reduce((sum, inv) => sum + inv.balance_due, 0)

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

  const handleViewInvoice = (id: string) => {
    router.push(`/dashboard/invoices/${id}`)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage all your invoices and bills
            </p>
          </div>
          <Link href="/dashboard/invoices/create">
            <Button className="gap-2 bg-red-600 hover:bg-red-700 h-10 px-4 rounded-lg shadow-sm">
              <Plus className="h-4 w-4" />
              Create Invoice
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 grid-cols-3">
          <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="rounded-xl bg-gray-100 p-2.5 hidden sm:block">
                <FileText className="h-5 w-5 text-gray-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500 truncate">Total Invoices</p>
                <p className="text-lg sm:text-xl font-bold text-gray-900">{invoices.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="rounded-xl bg-green-50 p-2.5 hidden sm:block">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500 truncate">Total Sales</p>
                <p className="text-lg sm:text-xl font-bold font-mono-nums text-green-600 truncate">
                  {formatCurrency(totalSales)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="rounded-xl bg-amber-50 p-2.5 hidden sm:block">
                <FileText className="h-5 w-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500 truncate">Total Due</p>
                <p className="text-lg sm:text-xl font-bold font-mono-nums text-amber-600 truncate">
                  {formatCurrency(totalDue)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="pb-4 px-4 md:px-6 pt-4 md:pt-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base font-semibold text-gray-900">All Invoices</CardTitle>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 bg-gray-50 border-gray-200 focus:bg-white rounded-lg"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-0 md:px-6 pb-4 md:pb-5">
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Invoice #</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Party</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Amount</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Due</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-gray-500">
                        Loading...
                      </td>
                    </tr>
                  ) : filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12">
                        <div className="flex flex-col items-center">
                          <div className="rounded-full bg-gray-100 p-4 mb-3">
                            <FileText className="h-6 w-6 text-gray-400" />
                          </div>
                          <p className="text-gray-500 font-medium">
                            {searchQuery ? 'No invoices found' : 'No invoices yet. Create your first invoice!'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((invoice) => (
                      <tr 
                        key={invoice.id} 
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() => handleViewInvoice(invoice.id)}
                      >
                        <td className="px-4 py-4 text-sm font-medium font-mono-nums text-gray-900">{invoice.invoice_number}</td>
                        <td className="px-4 py-4 text-sm text-gray-600 capitalize">{invoice.invoice_type}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{formatDate(invoice.invoice_date)}</td>
                        <td className="px-4 py-4 text-sm text-gray-700">{invoice.party_name || '-'}</td>
                        <td className="px-4 py-4 text-sm text-right font-mono-nums font-medium text-gray-900">
                          {formatCurrency(invoice.grand_total)}
                        </td>
                        <td className="px-4 py-4 text-sm text-right font-mono-nums text-gray-600">
                          {formatCurrency(invoice.balance_due)}
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${paymentColors[invoice.payment_status]}`}>
                            {invoice.payment_status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleViewInvoice(invoice.id)
                              }}
                              className="h-8 w-8 rounded-lg hover:bg-gray-100"
                            >
                              <Eye className="h-4 w-4 text-gray-500" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3 px-4">
              {isLoading ? (
                <div className="text-center py-12 text-gray-500">Loading...</div>
              ) : filteredInvoices.length === 0 ? (
                <div className="flex flex-col items-center py-12">
                  <div className="rounded-full bg-gray-100 p-4 mb-3">
                    <FileText className="h-6 w-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">
                    {searchQuery ? 'No invoices found' : 'No invoices yet'}
                  </p>
                </div>
              ) : (
                filteredInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="bg-gray-50 rounded-xl p-4 cursor-pointer active:bg-gray-100"
                    onClick={() => handleViewInvoice(invoice.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-gray-900 truncate">{invoice.party_name || 'Cash Sale'}</h3>
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            invoice.payment_status === 'paid'
                              ? 'bg-green-100 text-green-700'
                              : invoice.payment_status === 'partial'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {invoice.payment_status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 font-mono-nums">{invoice.invoice_number}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Date</p>
                        <p className="text-sm font-medium text-gray-700">{formatDate(invoice.invoice_date)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Amount</p>
                        <p className="text-sm font-bold font-mono-nums text-gray-900">{formatCurrency(invoice.grand_total)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Due</p>
                        <p className="text-sm font-bold font-mono-nums text-amber-600">{formatCurrency(invoice.balance_due)}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
