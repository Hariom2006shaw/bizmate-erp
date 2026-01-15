'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Search, Package, AlertTriangle, Edit, Trash2, ChevronRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency, UNITS, TAX_RATES } from '@/lib/constants'
import type { Tables } from '@/types/database'
import { toast } from 'sonner'

export default function InventoryPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<Tables<'items'>[]>([])
  const [categories, setCategories] = useState<Tables<'item_categories'>[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Tables<'items'> | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    item_code: '',
    category_id: '',
    hsn_code: '',
    unit: 'PCS',
    sale_price: 0,
    purchase_price: 0,
    tax_rate: 0,
    stock_quantity: 0,
    low_stock_alert: 10,
    description: '',
  })

  useEffect(() => {
    fetchItems()
    fetchCategories()
  }, [])

  async function fetchItems() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('is_active', true)
      .order('name')
    
    if (error) {
      toast.error('Failed to fetch items')
    } else {
      setItems(data || [])
    }
    setIsLoading(false)
  }

  async function fetchCategories() {
    const { data } = await supabase.from('item_categories').select('*').order('name')
    setCategories(data || [])
  }

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.item_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.hsn_code?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const payload = {
      ...formData,
      category_id: formData.category_id || null,
    }

    if (editingItem) {
      const { error } = await supabase
        .from('items')
        .update(payload)
        .eq('id', editingItem.id)
      
      if (error) {
        toast.error('Failed to update item')
      } else {
        toast.success('Item updated successfully')
        fetchItems()
        resetForm()
      }
    } else {
      const { error } = await supabase.from('items').insert([{ ...payload, user_id: user?.id }])
      
      if (error) {
        toast.error('Failed to create item')
      } else {
        toast.success('Item created successfully')
        fetchItems()
        resetForm()
      }
    }
  }

  const handleEdit = (item: Tables<'items'>) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      item_code: item.item_code || '',
      category_id: item.category_id || '',
      hsn_code: item.hsn_code || '',
      unit: item.unit,
      sale_price: item.sale_price,
      purchase_price: item.purchase_price,
      tax_rate: item.tax_rate,
      stock_quantity: item.stock_quantity,
      low_stock_alert: item.low_stock_alert,
      description: item.description || '',
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('items')
      .update({ is_active: false })
      .eq('id', id)
    
    if (error) {
      toast.error('Failed to delete item')
    } else {
      toast.success('Item deleted')
      fetchItems()
    }
  }

  const resetForm = () => {
    setEditingItem(null)
    setFormData({
      name: '',
      item_code: '',
      category_id: '',
      hsn_code: '',
      unit: 'PCS',
      sale_price: 0,
      purchase_price: 0,
      tax_rate: 0,
      stock_quantity: 0,
      low_stock_alert: 10,
      description: '',
    })
    setIsDialogOpen(false)
  }

  const lowStockCount = items.filter((item) => item.stock_quantity <= item.low_stock_alert).length
  const totalValue = items.reduce((sum, item) => sum + item.stock_quantity * item.purchase_price, 0)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage your products and stock levels
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-red-600 hover:bg-red-700 h-10 px-4 rounded-lg shadow-sm" onClick={() => resetForm()}>
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold text-gray-900">{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700">Item Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="h-11 rounded-lg border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="item_code" className="text-sm font-medium text-gray-700">Item Code</Label>
                    <Input
                      id="item_code"
                      value={formData.item_code}
                      onChange={(e) => setFormData({ ...formData, item_code: e.target.value })}
                      className="h-11 rounded-lg border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-sm font-medium text-gray-700">Category</Label>
                    <Select
                      value={formData.category_id}
                      onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                    >
                      <SelectTrigger className="h-11 rounded-lg border-gray-200">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hsn_code" className="text-sm font-medium text-gray-700">HSN Code</Label>
                    <Input
                      id="hsn_code"
                      value={formData.hsn_code}
                      onChange={(e) => setFormData({ ...formData, hsn_code: e.target.value })}
                      className="h-11 rounded-lg border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit" className="text-sm font-medium text-gray-700">Unit</Label>
                    <Select
                      value={formData.unit}
                      onValueChange={(value) => setFormData({ ...formData, unit: value })}
                    >
                      <SelectTrigger className="h-11 rounded-lg border-gray-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {UNITS.map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tax_rate" className="text-sm font-medium text-gray-700">Tax Rate (%)</Label>
                    <Select
                      value={formData.tax_rate.toString()}
                      onValueChange={(value) => setFormData({ ...formData, tax_rate: parseFloat(value) })}
                    >
                      <SelectTrigger className="h-11 rounded-lg border-gray-200">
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
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale_price" className="text-sm font-medium text-gray-700">Sale Price *</Label>
                    <Input
                      id="sale_price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.sale_price}
                      onChange={(e) => setFormData({ ...formData, sale_price: parseFloat(e.target.value) || 0 })}
                      required
                      className="h-11 rounded-lg border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="purchase_price" className="text-sm font-medium text-gray-700">Purchase Price</Label>
                    <Input
                      id="purchase_price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.purchase_price}
                      onChange={(e) => setFormData({ ...formData, purchase_price: parseFloat(e.target.value) || 0 })}
                      className="h-11 rounded-lg border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock_quantity" className="text-sm font-medium text-gray-700">Opening Stock</Label>
                    <Input
                      id="stock_quantity"
                      type="number"
                      min="0"
                      step="0.001"
                      value={formData.stock_quantity}
                      onChange={(e) => setFormData({ ...formData, stock_quantity: parseFloat(e.target.value) || 0 })}
                      className="h-11 rounded-lg border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="low_stock_alert" className="text-sm font-medium text-gray-700">Low Stock Alert</Label>
                    <Input
                      id="low_stock_alert"
                      type="number"
                      min="0"
                      value={formData.low_stock_alert}
                      onChange={(e) => setFormData({ ...formData, low_stock_alert: parseFloat(e.target.value) || 0 })}
                      className="h-11 rounded-lg border-gray-200"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <Button type="button" variant="outline" onClick={resetForm} className="h-10 px-4 rounded-lg border-gray-200">
                    Cancel
                  </Button>
                  <Button type="submit" className="h-10 px-6 rounded-lg bg-red-600 hover:bg-red-700">
                    {editingItem ? 'Update' : 'Save'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 grid-cols-3">
          <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="rounded-xl bg-gray-100 p-2.5 hidden sm:block">
                <Package className="h-5 w-5 text-gray-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500 truncate">Total Items</p>
                <p className="text-lg sm:text-xl font-bold text-gray-900">{items.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="rounded-xl bg-amber-50 p-2.5 hidden sm:block">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500 truncate">Low Stock</p>
                <p className="text-lg sm:text-xl font-bold text-amber-600">{lowStockCount}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="rounded-xl bg-green-50 p-2.5 hidden sm:block">
                <Package className="h-5 w-5 text-green-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500 truncate">Stock Value</p>
                <p className="text-lg sm:text-xl font-bold font-mono-nums text-green-600 truncate">{formatCurrency(totalValue)}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="pb-4 px-4 md:px-6 pt-4 md:pt-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base font-semibold text-gray-900">All Items</CardTitle>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search items..."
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
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Item Name</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Code</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">HSN</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Sale Price</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Stock</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Tax</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-gray-500">
                        Loading...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12">
                        <div className="flex flex-col items-center">
                          <div className="rounded-full bg-gray-100 p-4 mb-3">
                            <Package className="h-6 w-6 text-gray-400" />
                          </div>
                          <p className="text-gray-500 font-medium">
                            {searchQuery ? 'No items found' : 'No items yet. Add your first item!'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">{item.name}</td>
                        <td className="px-4 py-4 text-sm font-mono-nums text-gray-600">{item.item_code || '-'}</td>
                        <td className="px-4 py-4 text-sm font-mono-nums text-gray-600">{item.hsn_code || '-'}</td>
                        <td className="px-4 py-4 text-sm text-right font-mono-nums font-medium text-gray-900">
                          {formatCurrency(item.sale_price)}
                        </td>
                        <td className="px-4 py-4 text-sm text-right">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="font-mono-nums font-medium text-gray-900">{item.stock_quantity}</span>
                            <span className="text-xs text-gray-500">{item.unit}</span>
                            {item.stock_quantity <= item.low_stock_alert && (
                              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">Low</span>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-right font-mono-nums text-gray-600">{item.tax_rate}%</td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(item)}
                              className="h-8 w-8 rounded-lg hover:bg-gray-100"
                            >
                              <Edit className="h-4 w-4 text-gray-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(item.id)}
                              className="h-8 w-8 rounded-lg hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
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
              ) : filteredItems.length === 0 ? (
                <div className="flex flex-col items-center py-12">
                  <div className="rounded-full bg-gray-100 p-4 mb-3">
                    <Package className="h-6 w-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">
                    {searchQuery ? 'No items found' : 'No items yet'}
                  </p>
                </div>
              ) : (
                filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-50 rounded-xl p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-gray-900 truncate">{item.name}</h3>
                          {item.stock_quantity <= item.low_stock_alert && (
                            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold bg-red-100 text-red-700">Low</span>
                          )}
                        </div>
                        {item.item_code && <p className="text-xs text-gray-500 mt-0.5 font-mono-nums">{item.item_code}</p>}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(item)}
                          className="h-8 w-8 rounded-lg hover:bg-white"
                        >
                          <Edit className="h-4 w-4 text-gray-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(item.id)}
                          className="h-8 w-8 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Price</p>
                        <p className="text-sm font-bold font-mono-nums text-gray-900">{formatCurrency(item.sale_price)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Stock</p>
                        <p className="text-sm font-bold font-mono-nums text-gray-900">{item.stock_quantity} <span className="text-xs font-normal text-gray-500">{item.unit}</span></p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">Tax</p>
                        <p className="text-sm font-bold font-mono-nums text-gray-900">{item.tax_rate}%</p>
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
