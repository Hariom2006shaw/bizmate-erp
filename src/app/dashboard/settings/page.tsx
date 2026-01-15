'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Building2, CreditCard, FileText, Save } from 'lucide-react'
import { INDIAN_STATES } from '@/lib/constants'
import { toast } from 'sonner'

export default function SettingsPage() {
  const [businessData, setBusinessData] = useState({
    business_name: '',
    gst_number: '',
    pan_number: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    state_code: '27',
    pincode: '',
    phone: '',
    email: '',
    is_gst_registered: false,
  })

  const [bankData, setBankData] = useState({
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    upi_id: '',
  })

  const [termsData, setTermsData] = useState({
    terms_and_conditions: `1. Payment is due within 30 days from the date of invoice.
2. Goods once sold will not be taken back.
3. Subject to local jurisdiction.`,
  })

  const handleStateChange = (stateName: string) => {
    const state = INDIAN_STATES.find((s) => s.name === stateName)
    setBusinessData({
      ...businessData,
      state: stateName,
      state_code: state?.code || '',
    })
  }

  const handleSave = () => {
    toast.success('Settings saved successfully')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Configure your business details and preferences
          </p>
        </div>

        <Tabs defaultValue="business" className="space-y-6">
          <TabsList>
            <TabsTrigger value="business" className="gap-2">
              <Building2 className="h-4 w-4" />
              Business
            </TabsTrigger>
            <TabsTrigger value="bank" className="gap-2">
              <CreditCard className="h-4 w-4" />
              Bank Details
            </TabsTrigger>
            <TabsTrigger value="invoice" className="gap-2">
              <FileText className="h-4 w-4" />
              Invoice
            </TabsTrigger>
          </TabsList>

          <TabsContent value="business">
            <Card className="border shadow-none">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Business Information</CardTitle>
                <CardDescription>
                  This information will appear on your invoices and reports
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Business Name *</Label>
                    <Input
                      value={businessData.business_name}
                      onChange={(e) => setBusinessData({ ...businessData, business_name: e.target.value })}
                      placeholder="Your Business Name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      value={businessData.phone}
                      onChange={(e) => setBusinessData({ ...businessData, phone: e.target.value })}
                      placeholder="9876543210"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={businessData.email}
                      onChange={(e) => setBusinessData({ ...businessData, email: e.target.value })}
                      placeholder="business@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>PAN Number</Label>
                    <Input
                      value={businessData.pan_number}
                      onChange={(e) => setBusinessData({ ...businessData, pan_number: e.target.value.toUpperCase() })}
                      placeholder="ABCDE1234F"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-lg border">
                  <Switch
                    checked={businessData.is_gst_registered}
                    onCheckedChange={(checked) => setBusinessData({ ...businessData, is_gst_registered: checked })}
                  />
                  <div>
                    <Label>GST Registered</Label>
                    <p className="text-xs text-muted-foreground">Enable GST on invoices</p>
                  </div>
                </div>

                {businessData.is_gst_registered && (
                  <div className="space-y-2">
                    <Label>GST Number *</Label>
                    <Input
                      value={businessData.gst_number}
                      onChange={(e) => setBusinessData({ ...businessData, gst_number: e.target.value.toUpperCase() })}
                      placeholder="27XXXXX1234X1Z5"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Address</Label>
                  <Textarea
                    value={businessData.address}
                    onChange={(e) => setBusinessData({ ...businessData, address: e.target.value })}
                    placeholder="Shop/Office address"
                    rows={2}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input
                      value={businessData.city}
                      onChange={(e) => setBusinessData({ ...businessData, city: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>State *</Label>
                    <Select value={businessData.state} onValueChange={handleStateChange}>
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
                    <Label>Pincode</Label>
                    <Input
                      value={businessData.pincode}
                      onChange={(e) => setBusinessData({ ...businessData, pincode: e.target.value })}
                    />
                  </div>
                </div>

                <Button onClick={handleSave} className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bank">
            <Card className="border shadow-none">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Bank Account Details</CardTitle>
                <CardDescription>
                  These details will appear on your invoices for payment collection
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Bank Name</Label>
                    <Input
                      value={bankData.bank_name}
                      onChange={(e) => setBankData({ ...bankData, bank_name: e.target.value })}
                      placeholder="State Bank of India"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <Input
                      value={bankData.account_number}
                      onChange={(e) => setBankData({ ...bankData, account_number: e.target.value })}
                      placeholder="1234567890"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>IFSC Code</Label>
                    <Input
                      value={bankData.ifsc_code}
                      onChange={(e) => setBankData({ ...bankData, ifsc_code: e.target.value.toUpperCase() })}
                      placeholder="SBIN0001234"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>UPI ID</Label>
                    <Input
                      value={bankData.upi_id}
                      onChange={(e) => setBankData({ ...bankData, upi_id: e.target.value })}
                      placeholder="business@upi"
                    />
                  </div>
                </div>
                <Button onClick={handleSave} className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoice">
            <Card className="border shadow-none">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Invoice Settings</CardTitle>
                <CardDescription>
                  Default terms and conditions for your invoices
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Terms & Conditions</Label>
                  <Textarea
                    value={termsData.terms_and_conditions}
                    onChange={(e) => setTermsData({ ...termsData, terms_and_conditions: e.target.value })}
                    rows={6}
                  />
                </div>
                <Button onClick={handleSave} className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
