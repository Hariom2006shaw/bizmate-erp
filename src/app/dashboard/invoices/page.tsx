'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Eye, FileText } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatCurrency, formatDate } from '@/lib/constants'
import type { Tables } from '@/types/database'
import Link from 'next/link'

export default function InvoicesPage() {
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Invoices</h1>
            <p className="text-sm text-muted-foreground">
              Manage all your invoices and bills
            </p>
          </div>
          <Link href="/dashboard/invoices/create">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Invoice
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border shadow-none">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-muted p-2">
                <FileText className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Invoices</p>
                <p className="text-xl font-bold">{invoices.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border shadow-none">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-green-50 p-2">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Sales</p>
                <p className="text-xl font-bold font-mono-nums text-green-600">
                  {formatCurrency(totalSales)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border shadow-none">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-amber-50 p-2">
                <FileText className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Due</p>
                <p className="text-xl font-bold font-mono-nums text-amber-600">
                  {formatCurrency(totalDue)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border shadow-none">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base font-semibold">All Invoices</CardTitle>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Party</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : filteredInvoices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        {searchQuery ? 'No invoices found' : 'No invoices yet. Create your first invoice!'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredInvoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium font-mono-nums">{invoice.invoice_number}</TableCell>
                        <TableCell className="capitalize">{invoice.invoice_type}</TableCell>
                        <TableCell>{formatDate(invoice.invoice_date)}</TableCell>
                        <TableCell>{invoice.party_name || '-'}</TableCell>
                        <TableCell className="text-right font-mono-nums">
                          {formatCurrency(invoice.grand_total)}
                        </TableCell>
                        <TableCell className="text-right font-mono-nums">
                          {formatCurrency(invoice.balance_due)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              invoice.payment_status === 'paid'
                                ? 'default'
                                : invoice.payment_status === 'partial'
                                ? 'secondary'
                                : 'destructive'
                            }
                            className={
                              invoice.payment_status === 'paid'
                                ? 'bg-green-100 text-green-700 hover:bg-green-100'
                                : invoice.payment_status === 'partial'
                                ? 'bg-amber-100 text-amber-700 hover:bg-amber-100'
                                : 'bg-red-100 text-red-700 hover:bg-red-100'
                            }
                          >
                            {invoice.payment_status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
