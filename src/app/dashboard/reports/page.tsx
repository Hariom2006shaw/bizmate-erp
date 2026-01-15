'use client'

import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart3, FileText, Download } from 'lucide-react'
import { formatCurrency } from '@/lib/constants'

const reportCategories = [
  {
    title: 'Sales Reports',
    reports: [
      { name: 'Sales Summary', description: 'Overview of all sales' },
      { name: 'Party-wise Sales', description: 'Sales grouped by customer' },
      { name: 'Item-wise Sales', description: 'Sales grouped by item' },
    ],
  },
  {
    title: 'GST Reports',
    reports: [
      { name: 'GSTR-1', description: 'Outward supplies report' },
      { name: 'GSTR-3B', description: 'Monthly summary return' },
      { name: 'HSN Summary', description: 'HSN code wise summary' },
    ],
  },
  {
    title: 'Financial Reports',
    reports: [
      { name: 'Day Book', description: 'Daily transactions log' },
      { name: 'Cash Flow', description: 'Cash in/out summary' },
      { name: 'Profit & Loss', description: 'Income vs expenses' },
    ],
  },
]

export default function ReportsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Generate and export business reports
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="border shadow-none">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">This Month Sales</p>
              <p className="text-2xl font-bold font-mono-nums text-green-600">
                {formatCurrency(245000)}
              </p>
            </CardContent>
          </Card>
          <Card className="border shadow-none">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">This Month Purchases</p>
              <p className="text-2xl font-bold font-mono-nums text-orange-600">
                {formatCurrency(125000)}
              </p>
            </CardContent>
          </Card>
          <Card className="border shadow-none">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">This Month Expenses</p>
              <p className="text-2xl font-bold font-mono-nums text-primary">
                {formatCurrency(35000)}
              </p>
            </CardContent>
          </Card>
          <Card className="border shadow-none">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Net Profit</p>
              <p className="text-2xl font-bold font-mono-nums text-blue-600">
                {formatCurrency(85000)}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {reportCategories.map((category) => (
            <Card key={category.title} className="border shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <BarChart3 className="h-4 w-4" />
                  {category.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {category.reports.map((report) => (
                  <div
                    key={report.name}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{report.name}</p>
                      <p className="text-xs text-muted-foreground">{report.description}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon">
                        <FileText className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
