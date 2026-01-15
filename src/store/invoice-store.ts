'use client'

import { create } from 'zustand'
import type { Tables } from '@/types/database'

export interface InvoiceCartItem {
  id: string
  item_id: string | null
  item_name: string
  hsn_code: string
  batch_id: string | null
  quantity: number
  unit: string
  rate: number
  discount: number
  discount_type: 'percentage' | 'amount'
  tax_rate: number
  cgst_amount: number
  sgst_amount: number
  igst_amount: number
  total: number
}

interface InvoiceState {
  items: InvoiceCartItem[]
  party: Tables<'parties'> | null
  invoiceType: 'sales' | 'purchase' | 'quotation' | 'delivery_challan' | 'credit_note' | 'debit_note'
  invoiceDate: string
  dueDate: string | null
  referenceNumber: string
  notes: string
  terms: string
  discountAmount: number
  discountType: 'percentage' | 'amount'
  businessState: string
  businessStateCode: string
}

interface InvoiceActions {
  addItem: (item: Omit<InvoiceCartItem, 'id' | 'cgst_amount' | 'sgst_amount' | 'igst_amount' | 'total'>) => void
  updateItem: (id: string, item: Partial<InvoiceCartItem>) => void
  removeItem: (id: string) => void
  setParty: (party: Tables<'parties'> | null) => void
  setInvoiceType: (type: InvoiceState['invoiceType']) => void
  setInvoiceDate: (date: string) => void
  setDueDate: (date: string | null) => void
  setReferenceNumber: (ref: string) => void
  setNotes: (notes: string) => void
  setTerms: (terms: string) => void
  setDiscount: (amount: number, type: 'percentage' | 'amount') => void
  setBusinessLocation: (state: string, stateCode: string) => void
  clearCart: () => void
  getSubtotal: () => number
  getTaxBreakdown: () => { cgst: number; sgst: number; igst: number }
  getGrandTotal: () => number
}

const calculateItemTotals = (
  item: Omit<InvoiceCartItem, 'cgst_amount' | 'sgst_amount' | 'igst_amount' | 'total'>,
  isInterState: boolean
): Pick<InvoiceCartItem, 'cgst_amount' | 'sgst_amount' | 'igst_amount' | 'total'> => {
  const baseAmount = item.quantity * item.rate
  const discountValue = item.discount_type === 'percentage' 
    ? (baseAmount * item.discount) / 100 
    : item.discount
  const taxableAmount = baseAmount - discountValue
  const taxAmount = (taxableAmount * item.tax_rate) / 100

  if (isInterState) {
    return {
      cgst_amount: 0,
      sgst_amount: 0,
      igst_amount: taxAmount,
      total: taxableAmount + taxAmount,
    }
  }

  return {
    cgst_amount: taxAmount / 2,
    sgst_amount: taxAmount / 2,
    igst_amount: 0,
    total: taxableAmount + taxAmount,
  }
}

const generateItemId = () => `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

export const useInvoiceStore = create<InvoiceState & InvoiceActions>((set, get) => ({
  items: [],
  party: null,
  invoiceType: 'sales',
  invoiceDate: new Date().toISOString().split('T')[0],
  dueDate: null,
  referenceNumber: '',
  notes: '',
  terms: '',
  discountAmount: 0,
  discountType: 'amount',
  businessState: 'Maharashtra',
  businessStateCode: '27',

  addItem: (item) => {
    const state = get()
    const isInterState = state.party?.state_code !== state.businessStateCode
    const totals = calculateItemTotals(item, isInterState)
    
    set({
      items: [...state.items, { ...item, id: generateItemId(), ...totals }],
    })
  },

  updateItem: (id, updates) => {
    const state = get()
    const isInterState = state.party?.state_code !== state.businessStateCode
    
    set({
      items: state.items.map((item) => {
        if (item.id !== id) return item
        const updated = { ...item, ...updates }
        const totals = calculateItemTotals(updated, isInterState)
        return { ...updated, ...totals }
      }),
    })
  },

  removeItem: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }))
  },

  setParty: (party) => {
    const state = get()
    const isInterState = party?.state_code !== state.businessStateCode
    
    set({
      party,
      items: state.items.map((item) => {
        const totals = calculateItemTotals(item, isInterState)
        return { ...item, ...totals }
      }),
    })
  },

  setInvoiceType: (invoiceType) => set({ invoiceType }),
  setInvoiceDate: (invoiceDate) => set({ invoiceDate }),
  setDueDate: (dueDate) => set({ dueDate }),
  setReferenceNumber: (referenceNumber) => set({ referenceNumber }),
  setNotes: (notes) => set({ notes }),
  setTerms: (terms) => set({ terms }),
  
  setDiscount: (amount, type) => set({ discountAmount: amount, discountType: type }),
  
  setBusinessLocation: (businessState, businessStateCode) => {
    const state = get()
    const isInterState = state.party?.state_code !== businessStateCode
    
    set({
      businessState,
      businessStateCode,
      items: state.items.map((item) => {
        const totals = calculateItemTotals(item, isInterState)
        return { ...item, ...totals }
      }),
    })
  },

  clearCart: () => set({
    items: [],
    party: null,
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: null,
    referenceNumber: '',
    notes: '',
    terms: '',
    discountAmount: 0,
    discountType: 'amount',
  }),

  getSubtotal: () => {
    return get().items.reduce((sum, item) => {
      const baseAmount = item.quantity * item.rate
      const discount = item.discount_type === 'percentage' 
        ? (baseAmount * item.discount) / 100 
        : item.discount
      return sum + (baseAmount - discount)
    }, 0)
  },

  getTaxBreakdown: () => {
    const items = get().items
    return items.reduce(
      (acc, item) => ({
        cgst: acc.cgst + item.cgst_amount,
        sgst: acc.sgst + item.sgst_amount,
        igst: acc.igst + item.igst_amount,
      }),
      { cgst: 0, sgst: 0, igst: 0 }
    )
  },

  getGrandTotal: () => {
    const state = get()
    const subtotal = state.getSubtotal()
    const { cgst, sgst, igst } = state.getTaxBreakdown()
    const totalTax = cgst + sgst + igst
    
    const discountValue = state.discountType === 'percentage'
      ? (subtotal * state.discountAmount) / 100
      : state.discountAmount
    
    return subtotal + totalTax - discountValue
  },
}))
