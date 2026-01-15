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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Users, Edit, Trash2, Phone, Mail } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatCurrency, INDIAN_STATES } from '@/lib/constants'
import type { Tables } from '@/types/database'
import { toast } from 'sonner'

export default function CustomersPage() {
  const [parties, setParties] = useState<Tables<'parties'>[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingParty, setEditingParty] = useState<Tables<'parties'> | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    gst_number: '',
    billing_address: '',
    city: '',
    state: 'Maharashtra',
    state_code: '27',
    pincode: '',
    credit_limit: 0,
    opening_balance: 0,
    balance_type: 'to_collect' as const,
  })

  useEffect(() => {
    fetchParties()
  }, [])

  async function fetchParties() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('parties')
      .select('*')
      .eq('party_type', 'customer')
      .eq('is_active', true)
      .order('name')
    
    if (error) {
      toast.error('Failed to fetch customers')
    } else {
      setParties(data || [])
    }
    setIsLoading(false)
  }

  const filteredParties = parties.filter(
    (party) =>
      party.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      party.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      party.gst_number?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleStateChange = (stateName: string) => {
    const state = INDIAN_STATES.find((s) => s.name === stateName)
    setFormData({
      ...formData,
      state: stateName,
      state_code: state?.code || '',
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const payload = {
      ...formData,
      party_type: 'customer' as const,
      current_balance: formData.opening_balance,
    }

    if (editingParty) {
      const { error } = await supabase
        .from('parties')
        .update(payload)
        .eq('id', editingParty.id)
      
      if (error) {
        toast.error('Failed to update customer')
      } else {
        toast.success('Customer updated successfully')
        fetchParties()
        resetForm()
      }
    } else {
      const { error } = await supabase.from('parties').insert([payload])
      
      if (error) {
        toast.error('Failed to create customer')
      } else {
        toast.success('Customer created successfully')
        fetchParties()
        resetForm()
      }
    }
  }

  const handleEdit = (party: Tables<'parties'>) => {
    setEditingParty(party)
    setFormData({
      name: party.name,
      phone: party.phone || '',
      email: party.email || '',
      gst_number: party.gst_number || '',
      billing_address: party.billing_address || '',
      city: party.city || '',
      state: party.state,
      state_code: party.state_code || '',
      pincode: party.pincode || '',
      credit_limit: party.credit_limit,
      opening_balance: party.opening_balance,
      balance_type: party.balance_type,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return
    
    const { error } = await supabase
      .from('parties')
      .update({ is_active: false })
      .eq('id', id)
    
    if (error) {
      toast.error('Failed to delete customer')
    } else {
      toast.success('Customer deleted successfully')
      fetchParties()
    }
  }

  const resetForm = () => {
    setEditingParty(null)
    setFormData({
      name: '',
      phone: '',
      email: '',
      gst_number: '',
      billing_address: '',
      city: '',
      state: 'Maharashtra',
      state_code: '27',
      pincode: '',
      credit_limit: 0,
      opening_balance: 0,
      balance_type: 'to_collect',
    })
    setIsDialogOpen(false)
  }

  const totalReceivable = parties.reduce((sum, p) => 
    p.balance_type === 'to_collect' ? sum + p.current_balance : sum, 0
  )

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Customers</h1>
            <p className="text-sm text-muted-foreground">
              Manage your customers and track receivables
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={() => resetForm()}>
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingParty ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Customer Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="9876543210"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gst_number">GST Number</Label>
                    <Input
                      id="gst_number"
                      value={formData.gst_number}
                      onChange={(e) => setFormData({ ...formData, gst_number: e.target.value.toUpperCase() })}
                      placeholder="27XXXXX1234X1Z5"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="billing_address">Billing Address</Label>
                    <Input
                      id="billing_address"
                      value={formData.billing_address}
                      onChange={(e) => setFormData({ ...formData, billing_address: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Select value={formData.state} onValueChange={handleStateChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {INDIAN_STATES.map((state) => (
                          <SelectItem key={state.code} value={state.name}>
                            {state.name} ({state.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="credit_limit">Credit Limit</Label>
                    <Input
                      id="credit_limit"
                      type="number"
                      min="0"
                      value={formData.credit_limit}
                      onChange={(e) => setFormData({ ...formData, credit_limit: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="opening_balance">Opening Balance</Label>
                    <Input
                      id="opening_balance"
                      type="number"
                      value={formData.opening_balance}
                      onChange={(e) => setFormData({ ...formData, opening_balance: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="balance_type">Balance Type</Label>
                    <Select
                      value={formData.balance_type}
                      onValueChange={(value: 'to_collect' | 'to_pay') => setFormData({ ...formData, balance_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="to_collect">To Collect</SelectItem>
                        <SelectItem value="to_pay">To Pay</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingParty ? 'Update' : 'Save'}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-primary/10 p-2">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
                <p className="text-xl font-semibold">{parties.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-blue-50 p-2">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Receivable</p>
                <p className="text-xl font-semibold text-blue-600 font-mono-nums">
                  {formatCurrency(totalReceivable)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>All Customers</CardTitle>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search customers..."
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
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>GST</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : filteredParties.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {searchQuery ? 'No customers found' : 'No customers yet. Add your first customer!'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredParties.map((party) => (
                      <TableRow key={party.id}>
                        <TableCell className="font-medium">{party.name}</TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {party.phone && (
                              <span className="flex items-center gap-1 text-xs">
                                <Phone className="h-3 w-3" />
                                {party.phone}
                              </span>
                            )}
                            {party.email && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                {party.email}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono-nums text-xs">{party.gst_number || '-'}</TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {party.city ? `${party.city}, ` : ''}{party.state}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-col items-end">
                            <span className="font-mono-nums font-medium">
                              {formatCurrency(party.current_balance)}
                            </span>
                            <Badge
                              variant={party.balance_type === 'to_collect' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {party.balance_type === 'to_collect' ? 'To Collect' : 'To Pay'}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(party)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(party.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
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
