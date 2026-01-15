import { z } from 'zod'

const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
const phoneRegex = /^[6-9]\d{9}$/
const pincodeRegex = /^[1-9][0-9]{5}$/

export const partySchema = z.object({
  party_type: z.enum(['customer', 'vendor']),
  name: z.string().min(1, 'Name is required').max(100),
  phone: z.string().regex(phoneRegex, 'Invalid phone number').optional().or(z.literal('')),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  gst_number: z.string().regex(gstRegex, 'Invalid GST number').optional().or(z.literal('')),
  billing_address: z.string().max(500).optional(),
  shipping_address: z.string().max(500).optional(),
  city: z.string().max(50).optional(),
  state: z.string().min(1, 'State is required'),
  state_code: z.string().optional(),
  pincode: z.string().regex(pincodeRegex, 'Invalid pincode').optional().or(z.literal('')),
  credit_limit: z.number().min(0).default(0),
  opening_balance: z.number().default(0),
  balance_type: z.enum(['to_collect', 'to_pay']).default('to_collect'),
})

export const itemSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(100),
  item_code: z.string().max(50).optional(),
  category_id: z.string().uuid().optional().nullable(),
  hsn_code: z.string().max(10).optional(),
  unit: z.string().default('PCS'),
  sale_price: z.number().min(0, 'Sale price must be positive'),
  purchase_price: z.number().min(0).default(0),
  tax_rate: z.number().min(0).max(100).default(0),
  tax_inclusive: z.boolean().default(false),
  stock_quantity: z.number().default(0),
  low_stock_alert: z.number().min(0).default(10),
  has_batches: z.boolean().default(false),
  description: z.string().max(500).optional(),
})

export const invoiceItemSchema = z.object({
  item_id: z.string().uuid().optional().nullable(),
  item_name: z.string().min(1, 'Item name is required'),
  hsn_code: z.string().optional(),
  batch_id: z.string().uuid().optional().nullable(),
  quantity: z.number().min(0.001, 'Quantity must be positive'),
  unit: z.string().default('PCS'),
  rate: z.number().min(0, 'Rate must be positive'),
  discount: z.number().min(0).default(0),
  discount_type: z.enum(['percentage', 'amount']).default('amount'),
  tax_rate: z.number().min(0).max(100).default(0),
})

export const invoiceSchema = z.object({
  invoice_type: z.enum(['sales', 'purchase', 'quotation', 'delivery_challan', 'credit_note', 'debit_note']),
  party_id: z.string().uuid().optional().nullable(),
  party_name: z.string().optional(),
  party_address: z.string().optional(),
  party_gst: z.string().optional(),
  party_state: z.string().optional(),
  party_state_code: z.string().optional(),
  invoice_date: z.string(),
  due_date: z.string().optional().nullable(),
  reference_number: z.string().optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
})

export const paymentSchema = z.object({
  invoice_id: z.string().uuid().optional().nullable(),
  party_id: z.string().uuid().optional().nullable(),
  payment_type: z.enum(['received', 'made']),
  payment_mode: z.enum(['cash', 'bank', 'upi', 'cheque', 'card', 'other']).default('cash'),
  amount: z.number().min(0.01, 'Amount must be positive'),
  payment_date: z.string(),
  reference_number: z.string().optional(),
  notes: z.string().optional(),
})

export const expenseSchema = z.object({
  category_id: z.string().uuid().optional().nullable(),
  amount: z.number().min(0.01, 'Amount must be positive'),
  expense_date: z.string(),
  payment_mode: z.enum(['cash', 'bank', 'upi', 'cheque', 'card', 'other']).default('cash'),
  description: z.string().max(500).optional(),
  reference_number: z.string().optional(),
})

export const businessSettingsSchema = z.object({
  business_name: z.string().min(1, 'Business name is required').max(100),
  gst_number: z.string().regex(gstRegex, 'Invalid GST number').optional().or(z.literal('')),
  pan_number: z.string().regex(panRegex, 'Invalid PAN number').optional().or(z.literal('')),
  address: z.string().max(500).optional(),
  city: z.string().max(50).optional(),
  state: z.string().min(1, 'State is required'),
  state_code: z.string().optional(),
  pincode: z.string().regex(pincodeRegex, 'Invalid pincode').optional().or(z.literal('')),
  phone: z.string().regex(phoneRegex, 'Invalid phone number').optional().or(z.literal('')),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  bank_name: z.string().max(100).optional(),
  account_number: z.string().max(20).optional(),
  ifsc_code: z.string().max(11).optional(),
  upi_id: z.string().max(50).optional(),
  terms_and_conditions: z.string().max(2000).optional(),
  is_gst_registered: z.boolean().default(false),
})

export type PartyFormData = z.infer<typeof partySchema>
export type ItemFormData = z.infer<typeof itemSchema>
export type InvoiceItemFormData = z.infer<typeof invoiceItemSchema>
export type InvoiceFormData = z.infer<typeof invoiceSchema>
export type PaymentFormData = z.infer<typeof paymentSchema>
export type ExpenseFormData = z.infer<typeof expenseSchema>
export type BusinessSettingsFormData = z.infer<typeof businessSettingsSchema>
