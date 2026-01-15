export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type PartyType = 'customer' | 'vendor'
export type BalanceType = 'to_collect' | 'to_pay'
export type InvoiceType = 'sales' | 'purchase' | 'quotation' | 'delivery_challan' | 'credit_note' | 'debit_note'
export type DiscountType = 'percentage' | 'amount'
export type PaymentStatus = 'unpaid' | 'partial' | 'paid'
export type InvoiceStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'cancelled'
export type PaymentType = 'received' | 'made'
export type PaymentMode = 'cash' | 'bank' | 'upi' | 'cheque' | 'card' | 'other'
export type TransactionType = 'cash_in' | 'cash_out'

export interface Database {
  public: {
    Tables: {
      business_settings: {
        Row: {
          id: string
          business_name: string
          gst_number: string | null
          pan_number: string | null
          address: string | null
          city: string | null
          state: string
          state_code: string | null
          pincode: string | null
          phone: string | null
          email: string | null
          logo_url: string | null
          bank_name: string | null
          account_number: string | null
          ifsc_code: string | null
          upi_id: string | null
          terms_and_conditions: string | null
          is_gst_registered: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_name: string
          gst_number?: string | null
          pan_number?: string | null
          address?: string | null
          city?: string | null
          state?: string
          state_code?: string | null
          pincode?: string | null
          phone?: string | null
          email?: string | null
          logo_url?: string | null
          bank_name?: string | null
          account_number?: string | null
          ifsc_code?: string | null
          upi_id?: string | null
          terms_and_conditions?: string | null
          is_gst_registered?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_name?: string
          gst_number?: string | null
          pan_number?: string | null
          address?: string | null
          city?: string | null
          state?: string
          state_code?: string | null
          pincode?: string | null
          phone?: string | null
          email?: string | null
          logo_url?: string | null
          bank_name?: string | null
          account_number?: string | null
          ifsc_code?: string | null
          upi_id?: string | null
          terms_and_conditions?: string | null
          is_gst_registered?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      parties: {
        Row: {
          id: string
          party_type: PartyType
          name: string
          phone: string | null
          email: string | null
          gst_number: string | null
          billing_address: string | null
          shipping_address: string | null
          city: string | null
          state: string
          state_code: string | null
          pincode: string | null
          credit_limit: number
          opening_balance: number
          balance_type: BalanceType
          current_balance: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          party_type: PartyType
          name: string
          phone?: string | null
          email?: string | null
          gst_number?: string | null
          billing_address?: string | null
          shipping_address?: string | null
          city?: string | null
          state?: string
          state_code?: string | null
          pincode?: string | null
          credit_limit?: number
          opening_balance?: number
          balance_type?: BalanceType
          current_balance?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          party_type?: PartyType
          name?: string
          phone?: string | null
          email?: string | null
          gst_number?: string | null
          billing_address?: string | null
          shipping_address?: string | null
          city?: string | null
          state?: string
          state_code?: string | null
          pincode?: string | null
          credit_limit?: number
          opening_balance?: number
          balance_type?: BalanceType
          current_balance?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      item_categories: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          created_at?: string
        }
      }
      items: {
        Row: {
          id: string
          name: string
          item_code: string | null
          category_id: string | null
          hsn_code: string | null
          unit: string
          sale_price: number
          purchase_price: number
          tax_rate: number
          tax_inclusive: boolean
          stock_quantity: number
          low_stock_alert: number
          has_batches: boolean
          description: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          item_code?: string | null
          category_id?: string | null
          hsn_code?: string | null
          unit?: string
          sale_price?: number
          purchase_price?: number
          tax_rate?: number
          tax_inclusive?: boolean
          stock_quantity?: number
          low_stock_alert?: number
          has_batches?: boolean
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          item_code?: string | null
          category_id?: string | null
          hsn_code?: string | null
          unit?: string
          sale_price?: number
          purchase_price?: number
          tax_rate?: number
          tax_inclusive?: boolean
          stock_quantity?: number
          low_stock_alert?: number
          has_batches?: boolean
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      item_batches: {
        Row: {
          id: string
          item_id: string
          batch_number: string
          manufacturing_date: string | null
          expiry_date: string | null
          quantity: number
          purchase_price: number | null
          sale_price: number | null
          created_at: string
        }
        Insert: {
          id?: string
          item_id: string
          batch_number: string
          manufacturing_date?: string | null
          expiry_date?: string | null
          quantity?: number
          purchase_price?: number | null
          sale_price?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          batch_number?: string
          manufacturing_date?: string | null
          expiry_date?: string | null
          quantity?: number
          purchase_price?: number | null
          sale_price?: number | null
          created_at?: string
        }
      }
      invoices: {
        Row: {
          id: string
          invoice_number: string
          invoice_type: InvoiceType
          party_id: string | null
          party_name: string | null
          party_address: string | null
          party_gst: string | null
          party_state: string | null
          party_state_code: string | null
          invoice_date: string
          due_date: string | null
          reference_number: string | null
          converted_from_id: string | null
          subtotal: number
          discount_amount: number
          discount_type: DiscountType
          cgst_amount: number
          sgst_amount: number
          igst_amount: number
          total_tax: number
          round_off: number
          grand_total: number
          amount_paid: number
          balance_due: number
          payment_status: PaymentStatus
          notes: string | null
          terms: string | null
          status: InvoiceStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          invoice_number: string
          invoice_type: InvoiceType
          party_id?: string | null
          party_name?: string | null
          party_address?: string | null
          party_gst?: string | null
          party_state?: string | null
          party_state_code?: string | null
          invoice_date?: string
          due_date?: string | null
          reference_number?: string | null
          converted_from_id?: string | null
          subtotal?: number
          discount_amount?: number
          discount_type?: DiscountType
          cgst_amount?: number
          sgst_amount?: number
          igst_amount?: number
          total_tax?: number
          round_off?: number
          grand_total?: number
          amount_paid?: number
          balance_due?: number
          payment_status?: PaymentStatus
          notes?: string | null
          terms?: string | null
          status?: InvoiceStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          invoice_number?: string
          invoice_type?: InvoiceType
          party_id?: string | null
          party_name?: string | null
          party_address?: string | null
          party_gst?: string | null
          party_state?: string | null
          party_state_code?: string | null
          invoice_date?: string
          due_date?: string | null
          reference_number?: string | null
          converted_from_id?: string | null
          subtotal?: number
          discount_amount?: number
          discount_type?: DiscountType
          cgst_amount?: number
          sgst_amount?: number
          igst_amount?: number
          total_tax?: number
          round_off?: number
          grand_total?: number
          amount_paid?: number
          balance_due?: number
          payment_status?: PaymentStatus
          notes?: string | null
          terms?: string | null
          status?: InvoiceStatus
          created_at?: string
          updated_at?: string
        }
      }
      invoice_items: {
        Row: {
          id: string
          invoice_id: string
          item_id: string | null
          item_name: string
          hsn_code: string | null
          batch_id: string | null
          quantity: number
          unit: string
          rate: number
          discount: number
          discount_type: DiscountType
          tax_rate: number
          cgst_amount: number
          sgst_amount: number
          igst_amount: number
          total: number
          created_at: string
        }
        Insert: {
          id?: string
          invoice_id: string
          item_id?: string | null
          item_name: string
          hsn_code?: string | null
          batch_id?: string | null
          quantity?: number
          unit?: string
          rate?: number
          discount?: number
          discount_type?: DiscountType
          tax_rate?: number
          cgst_amount?: number
          sgst_amount?: number
          igst_amount?: number
          total?: number
          created_at?: string
        }
        Update: {
          id?: string
          invoice_id?: string
          item_id?: string | null
          item_name?: string
          hsn_code?: string | null
          batch_id?: string | null
          quantity?: number
          unit?: string
          rate?: number
          discount?: number
          discount_type?: DiscountType
          tax_rate?: number
          cgst_amount?: number
          sgst_amount?: number
          igst_amount?: number
          total?: number
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          invoice_id: string | null
          party_id: string | null
          payment_type: PaymentType
          payment_mode: PaymentMode
          amount: number
          payment_date: string
          reference_number: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          invoice_id?: string | null
          party_id?: string | null
          payment_type: PaymentType
          payment_mode?: PaymentMode
          amount: number
          payment_date?: string
          reference_number?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          invoice_id?: string | null
          party_id?: string | null
          payment_type?: PaymentType
          payment_mode?: PaymentMode
          amount?: number
          payment_date?: string
          reference_number?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      expense_categories: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          created_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          category_id: string | null
          amount: number
          expense_date: string
          payment_mode: PaymentMode
          description: string | null
          reference_number: string | null
          created_at: string
        }
        Insert: {
          id?: string
          category_id?: string | null
          amount: number
          expense_date?: string
          payment_mode?: PaymentMode
          description?: string | null
          reference_number?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          category_id?: string | null
          amount?: number
          expense_date?: string
          payment_mode?: PaymentMode
          description?: string | null
          reference_number?: string | null
          created_at?: string
        }
      }
      cash_transactions: {
        Row: {
          id: string
          transaction_type: TransactionType
          amount: number
          transaction_date: string
          category: string | null
          description: string | null
          reference_id: string | null
          reference_type: string | null
          created_at: string
        }
        Insert: {
          id?: string
          transaction_type: TransactionType
          amount: number
          transaction_date?: string
          category?: string | null
          description?: string | null
          reference_id?: string | null
          reference_type?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          transaction_type?: TransactionType
          amount?: number
          transaction_date?: string
          category?: string | null
          description?: string | null
          reference_id?: string | null
          reference_type?: string | null
          created_at?: string
        }
      }
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
