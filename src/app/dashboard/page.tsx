'use client'

import { useState, useEffect, useMemo } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  ArrowDownLeft,
  ArrowUpRight,
  IndianRupee,
  TrendingUp,
  Package,
  Users,
  FileText,
  AlertTriangle,
  Plus,
  ChevronRight,
} from 'lucide-react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/constants'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/types/database'

interface DashboardStats {
  totalSales: number
  toCollect: number
  toCollectParties: number
  toPay: number
  toPayParties: number
  cashInHand: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    toCollect: 0,
    toCollectParties: 0,
    toPay: 0,
    toPayParties: 0,
    cashInHand: 0,
  })
  const [recentInvoices, setRecentInvoices] = useState<Tables<'invoices'>[]>([])
  const [lowStockItems, setLowStockItems] = useState<Tables<'items'>[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    setIsLoading(true)

    const { data: invoicesData } = await supabase
      .from('invoices')
      .select('*')
      .eq('invoice_type', 'sales')
      .order('created_at', { ascending: false })
      .limit(5)

    setRecentInvoices(invoicesData || [])

    const { data: salesData } = await supabase
      .from('invoices')
      .select('grand_total, balance_due')
      .eq('invoice_type', 'sales')
      .not('status', 'eq', 'cancelled')

    const totalSales = salesData?.reduce((sum, inv) => sum + inv.grand_total, 0) || 0

    const { data: receivables } = await supabase
      .from('parties')
      .select('current_balance')
      .eq('balance_type', 'to_collect')
      .gt('current_balance', 0)

    const toCollect = receivables?.reduce((sum, p) => sum + p.current_balance, 0) || 0
    const toCollectParties = receivables?.length || 0

    const { data: payables } = await supabase
      .from('parties')
      .select('current_balance')
      .eq('balance_type', 'to_pay')
      .gt('current_balance', 0)

    const toPay = payables?.reduce((sum, p) => sum + p.current_balance, 0) || 0
    const toPayParties = payables?.length || 0

    const { data: cashTx } = await supabase
      .from('cash_transactions')
      .select('transaction_type, amount')

    let cashInHand = 0
    cashTx?.forEach((tx) => {
      if (tx.transaction_type === 'cash_in') {
        cashInHand += tx.amount
      } else {
        cashInHand -= tx.amount
      }
    })

    setStats({
      totalSales,
      toCollect,
      toCollectParties,
      toPay,
      toPayParties,
      cashInHand: Math.max(0, cashInHand),
    })

    const { data: lowStock } = await supabase
      .from('items')
      .select('*')
      .eq('is_active', true)
      .filter('stock_quantity', 'lte', 'low_stock_alert')
      .order('stock_quantity')
      .limit(5)

    const filteredLowStock = (lowStock || []).filter(
      (item) => item.stock_quantity <= item.low_stock_alert
    )
    setLowStockItems(filteredLowStock)

    setIsLoading(false)
  }

  const quickActions = [
    { title: 'New Invoice', href: '/dashboard/invoices/create', icon: FileText },
    { title: 'Add Party', href: '/dashboard/parties', icon: Users },
    { title: 'Add Item', href: '/dashboard/inventory', icon: Package },
    { title: 'View Reports', href: '/dashboard/reports', icon: TrendingUp },
  ]

  const statCards = useMemo(() => [
    {
      title: 'Total Sales',
      value: stats.totalSales,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'To Collect',
      value: stats.toCollect,
      subtitle: `from ${stats.toCollectParties} parties`,
      icon: ArrowDownLeft,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'To Pay',
      value: stats.toPay,
      subtitle: `to ${stats.toPayParties} vendors`,
      icon: ArrowUpRight,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Cash in Hand',
      value: stats.cashInHand,
      icon: IndianRupee,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ], [stats])

  const paymentColors = {
    unpaid: 'bg-red-50 text-red-700 border-red-200',
    partial: 'bg-amber-50 text-amber-700 border-amber-200',
    paid: 'bg-green-50 text-green-700 border-green-200',
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Welcome back! Here&apos;s your business overview.
            </p>
          </div>
          <Link href="/dashboard/invoices/create" className="hidden sm:block">
            <Button className="gap-2 bg-red-600 hover:bg-red-700 h-10 px-4 rounded-lg shadow-sm">
              <Plus className="h-4 w-4" />
              New Invoice
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title} className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
                <CardContent className="p-4 md:p-5">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-xs md:text-sm font-medium text-gray-500 truncate">{stat.title}</p>
                      <p className="text-lg md:text-2xl font-bold font-mono-nums text-gray-900 truncate">
                        {isLoading ? '...' : formatCurrency(stat.value)}
                      </p>
                      {stat.subtitle && (
                        <p className="text-xs text-gray-500 truncate">{stat.subtitle}</p>
                      )}
                    </div>
                    <div className={`rounded-xl p-2.5 ${stat.bgColor} hidden sm:block flex-shrink-0`}>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="block md:hidden">
          <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-base font-semibold text-gray-900">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-4 gap-2 p-4 pt-2">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Link key={action.href} href={action.href}>
                    <div className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                        <Icon className="h-5 w-5 text-red-600" />
                      </div>
                      <span className="text-xs font-medium text-gray-700 text-center leading-tight">{action.title}</span>
                    </div>
                  </Link>
                )
              })}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2 px-4 md:px-6 pt-4 md:pt-5">
              <CardTitle className="text-base font-semibold text-gray-900">Recent Invoices</CardTitle>
              <Link href="/dashboard/invoices">
                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-3">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="px-0 md:px-6 pb-4 md:pb-5">
              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600"></div>
                </div>
              ) : recentInvoices.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 px-4">
                  <div className="rounded-full bg-gray-100 p-3 mb-3">
                    <FileText className="h-6 w-6 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500 text-center">No invoices yet. Create your first invoice!</p>
                  <Link href="/dashboard/invoices/create" className="mt-3">
                    <Button size="sm" className="bg-red-600 hover:bg-red-700">Create Invoice</Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="hidden md:block">
                    <div className="grid grid-cols-5 gap-4 border-b border-gray-200 pb-3 px-4 md:px-0 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <span>Invoice</span>
                      <span className="col-span-2">Party</span>
                      <span className="text-right">Amount</span>
                      <span className="text-right">Status</span>
                    </div>
                    {recentInvoices.map((inv) => (
                      <Link href={`/dashboard/invoices/${inv.id}`} key={inv.id}>
                        <div className="grid grid-cols-5 gap-4 border-b border-gray-100 py-4 px-4 md:px-0 text-sm last:border-0 hover:bg-gray-50 transition-colors cursor-pointer">
                          <span className="font-medium font-mono-nums text-xs text-gray-700">{inv.invoice_number}</span>
                          <span className="col-span-2 truncate text-gray-700">{inv.party_name || 'Cash Sale'}</span>
                          <span className="text-right font-mono-nums font-medium text-gray-900">
                            {formatCurrency(inv.grand_total)}
                          </span>
                          <span className="text-right">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${paymentColors[inv.payment_status]}`}>
                              {inv.payment_status}
                            </span>
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="md:hidden space-y-3 px-4">
                    {recentInvoices.map((inv) => (
                      <Link href={`/dashboard/invoices/${inv.id}`} key={inv.id}>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-gray-900 truncate">{inv.party_name || 'Cash Sale'}</p>
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                inv.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                                inv.payment_status === 'partial' ? 'bg-amber-100 text-amber-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {inv.payment_status}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5 font-mono-nums">{inv.invoice_number}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold font-mono-nums text-gray-900">
                              {formatCurrency(inv.grand_total)}
                            </span>
                            <ChevronRight className="h-4 w-4 text-gray-400" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="bg-white border border-gray-200 shadow-sm rounded-xl hidden md:block">
              <CardHeader className="pb-3 px-5 pt-5">
                <CardTitle className="text-base font-semibold text-gray-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 px-5 pb-5">
                {quickActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <Link key={action.href} href={action.href}>
                      <Button
                        variant="outline"
                        className="h-auto w-full flex-col gap-2 py-5 border border-gray-200 hover:border-red-200 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Icon className="h-5 w-5 text-gray-500" />
                        <span className="text-xs font-medium text-gray-700">{action.title}</span>
                      </Button>
                    </Link>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
              <CardHeader className="flex flex-row items-center gap-2 pb-3 px-4 md:px-5 pt-4 md:pt-5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">Low Stock Alerts</CardTitle>
              </CardHeader>
              <CardContent className="px-4 md:px-5 pb-4 md:pb-5">
                {isLoading ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-amber-600"></div>
                  </div>
                ) : lowStockItems.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-gray-500">All items are well stocked!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lowStockItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 bg-amber-50/50 rounded-lg">
                        <span className="text-sm font-medium text-gray-700 truncate flex-1 min-w-0">{item.name}</span>
                        <span className="text-sm font-bold text-amber-600 font-mono-nums ml-2">
                          {item.stock_quantity} left
                        </span>
                      </div>
                    ))}
                    <Link href="/dashboard/inventory">
                      <Button variant="outline" size="sm" className="w-full mt-2 h-10 border-gray-200 hover:border-red-200 hover:bg-red-50 rounded-lg">
                        Manage Inventory
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
