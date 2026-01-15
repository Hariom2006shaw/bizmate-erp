'use client'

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
} from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/constants'

const stats = [
  {
    title: 'Total Sales',
    value: 245000,
    change: '+12.5%',
    changeType: 'positive' as const,
    icon: TrendingUp,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
  },
  {
    title: 'To Collect',
    value: 87500,
    subtitle: 'from 12 parties',
    icon: ArrowDownLeft,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    title: 'To Pay',
    value: 42300,
    subtitle: 'to 5 vendors',
    icon: ArrowUpRight,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
  },
  {
    title: 'Cash in Hand',
    value: 156200,
    change: '+5.2%',
    changeType: 'positive' as const,
    icon: IndianRupee,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
]

const quickActions = [
  { title: 'New Sale Invoice', href: '/sales/invoices/new', icon: FileText },
  { title: 'Add Customer', href: '/parties/customers/new', icon: Users },
  { title: 'Add Item', href: '/inventory/new', icon: Package },
  { title: 'Record Payment', href: '/payments/in', icon: IndianRupee },
]

const recentTransactions = [
  { id: 'INV-2501-0001', party: 'ABC Electronics', type: 'Sale', amount: 15600, status: 'paid' },
  { id: 'INV-2501-0002', party: 'XYZ Trading Co.', type: 'Sale', amount: 8900, status: 'unpaid' },
  { id: 'PUR-2501-0001', party: 'Global Supplies', type: 'Purchase', amount: 22500, status: 'partial' },
  { id: 'INV-2501-0003', party: 'Quick Mart', type: 'Sale', amount: 5200, status: 'paid' },
  { id: 'INV-2501-0004', party: 'City Store', type: 'Sale', amount: 12800, status: 'unpaid' },
]

const lowStockItems = [
  { name: 'Laptop Stand', stock: 3, alert: 10 },
  { name: 'USB Cable Type-C', stock: 8, alert: 20 },
  { name: 'Wireless Mouse', stock: 5, alert: 15 },
]

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Welcome back! Here&apos;s your business overview.
            </p>
          </div>
          <Link href="/sales/invoices/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Invoice
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-semibold font-mono-nums">
                        {formatCurrency(stat.value)}
                      </p>
                      {stat.change && (
                        <p
                          className={`text-xs ${
                            stat.changeType === 'positive' ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {stat.change} from last month
                        </p>
                      )}
                      {stat.subtitle && (
                        <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                      )}
                    </div>
                    <div className={`rounded-lg p-2.5 ${stat.bgColor}`}>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-medium">Recent Transactions</CardTitle>
              <Link href="/reports">
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="grid grid-cols-5 gap-4 border-b pb-2 text-xs font-medium text-muted-foreground">
                  <span>Invoice</span>
                  <span className="col-span-2">Party</span>
                  <span className="text-right">Amount</span>
                  <span className="text-right">Status</span>
                </div>
                {recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="grid grid-cols-5 gap-4 border-b py-3 text-sm last:border-0"
                  >
                    <span className="font-medium font-mono-nums text-xs">{tx.id}</span>
                    <span className="col-span-2 truncate">{tx.party}</span>
                    <span className="text-right font-mono-nums">
                      {formatCurrency(tx.amount)}
                    </span>
                    <span className="text-right">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          tx.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : tx.status === 'partial'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                {quickActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <Link key={action.href} href={action.href}>
                      <Button
                        variant="outline"
                        className="h-auto w-full flex-col gap-2 py-4"
                      >
                        <Icon className="h-5 w-5 text-muted-foreground" />
                        <span className="text-xs">{action.title}</span>
                      </Button>
                    </Link>
                  )
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2 pb-3">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <CardTitle className="text-base font-medium">Low Stock Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lowStockItems.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <span className="text-sm">{item.name}</span>
                      <span className="text-sm font-medium text-amber-600">
                        {item.stock} left
                      </span>
                    </div>
                  ))}
                  <Link href="/inventory">
                    <Button variant="outline" size="sm" className="w-full mt-2">
                      Manage Inventory
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
