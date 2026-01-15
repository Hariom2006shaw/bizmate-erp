'use client'

import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Tables } from '@/types/database'

interface InvoiceItem {
  item_name: string
  hsn_code: string | null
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

interface InvoiceData {
  invoice_number: string
  invoice_type: string
  invoice_date: string
  due_date?: string | null
  party_name: string | null
  party_address: string | null
  party_gst: string | null
  party_state: string | null
  party_state_code: string | null
  subtotal: number
  cgst_amount: number
  sgst_amount: number
  igst_amount: number
  total_tax: number
  round_off: number
  grand_total: number
  notes?: string | null
  terms?: string | null
  items: InvoiceItem[]
}

interface BusinessSettings {
  business_name: string
  gst_number?: string | null
  pan_number?: string | null
  address?: string | null
  city?: string | null
  state: string
  state_code?: string | null
  pincode?: string | null
  phone?: string | null
  email?: string | null
  logo_url?: string | null
  bank_name?: string | null
  account_number?: string | null
  ifsc_code?: string | null
  upi_id?: string | null
}

const numberToWords = (num: number): string => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
  
  const convertLessThanThousand = (n: number): string => {
    if (n === 0) return ''
    if (n < 20) return ones[n]
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '')
    return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + convertLessThanThousand(n % 100) : '')
  }
  
  if (num === 0) return 'Zero'
  
  const crore = Math.floor(num / 10000000)
  const lakh = Math.floor((num % 10000000) / 100000)
  const thousand = Math.floor((num % 100000) / 1000)
  const remainder = num % 1000
  
  let result = ''
  if (crore) result += convertLessThanThousand(crore) + ' Crore '
  if (lakh) result += convertLessThanThousand(lakh) + ' Lakh '
  if (thousand) result += convertLessThanThousand(thousand) + ' Thousand '
  if (remainder) result += convertLessThanThousand(remainder)
  
  return result.trim() + ' Rupees Only'
}

const formatCurrencyPlain = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

const formatDatePlain = (date: string): string => {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function usePDFGenerator() {
  const generatePDF = (
    invoiceData: InvoiceData,
    businessSettings: BusinessSettings
  ): void => {
    const doc = new jsPDF('p', 'mm', 'a4')
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 15
    const contentWidth = pageWidth - margin * 2
    let yPos = margin

    const isInterState = invoiceData.party_state_code !== businessSettings.state_code

    doc.setFillColor(220, 38, 38)
    doc.rect(0, 0, pageWidth, 8, 'F')

    yPos = 20
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(17, 24, 39)
    doc.text(businessSettings.business_name, margin, yPos)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    yPos += 6
    
    if (businessSettings.address) {
      doc.text(businessSettings.address, margin, yPos)
      yPos += 4
    }
    
    const cityStateLine = [businessSettings.city, businessSettings.state, businessSettings.pincode]
      .filter(Boolean)
      .join(', ')
    if (cityStateLine) {
      doc.text(cityStateLine, margin, yPos)
      yPos += 4
    }
    
    if (businessSettings.phone) {
      doc.text(`Phone: ${businessSettings.phone}`, margin, yPos)
      yPos += 4
    }
    
    if (businessSettings.email) {
      doc.text(`Email: ${businessSettings.email}`, margin, yPos)
      yPos += 4
    }

    if (businessSettings.gst_number) {
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(17, 24, 39)
      doc.text(`GSTIN: ${businessSettings.gst_number}`, margin, yPos)
    }

    const invoiceTypeLabel = {
      sales: 'TAX INVOICE',
      purchase: 'PURCHASE BILL',
      quotation: 'QUOTATION',
      delivery_challan: 'DELIVERY CHALLAN',
      credit_note: 'CREDIT NOTE',
      debit_note: 'DEBIT NOTE',
    }[invoiceData.invoice_type] || 'TAX INVOICE'

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(220, 38, 38)
    doc.text(invoiceTypeLabel, pageWidth - margin, 20, { align: 'right' })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    doc.text(`Invoice No: ${invoiceData.invoice_number}`, pageWidth - margin, 28, { align: 'right' })
    doc.text(`Date: ${formatDatePlain(invoiceData.invoice_date)}`, pageWidth - margin, 33, { align: 'right' })
    
    if (invoiceData.due_date) {
      doc.text(`Due Date: ${formatDatePlain(invoiceData.due_date)}`, pageWidth - margin, 38, { align: 'right' })
    }

    yPos = 55
    doc.setDrawColor(229, 231, 235)
    doc.line(margin, yPos, pageWidth - margin, yPos)
    yPos += 8

    doc.setFillColor(249, 250, 251)
    doc.rect(margin, yPos - 4, contentWidth / 2 - 5, 35, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    doc.text('BILL TO:', margin + 4, yPos)
    
    yPos += 5
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(17, 24, 39)
    doc.text(invoiceData.party_name || 'Cash Sale', margin + 4, yPos)
    
    yPos += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    
    if (invoiceData.party_address) {
      const addressLines = doc.splitTextToSize(invoiceData.party_address, contentWidth / 2 - 15)
      doc.text(addressLines, margin + 4, yPos)
      yPos += addressLines.length * 4
    }
    
    if (invoiceData.party_state) {
      doc.text(`${invoiceData.party_state} (${invoiceData.party_state_code || ''})`, margin + 4, yPos)
      yPos += 4
    }
    
    if (invoiceData.party_gst) {
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(17, 24, 39)
      doc.text(`GSTIN: ${invoiceData.party_gst}`, margin + 4, yPos)
    }

    yPos = 95
    
    const tableColumns = isInterState
      ? ['#', 'Item Description', 'HSN', 'Qty', 'Unit', 'Rate', 'IGST', 'Amount']
      : ['#', 'Item Description', 'HSN', 'Qty', 'Unit', 'Rate', 'CGST', 'SGST', 'Amount']

    const tableBody = invoiceData.items.map((item, index) => {
      const baseAmount = item.quantity * item.rate
      const discountValue = item.discount_type === 'percentage' 
        ? (baseAmount * item.discount) / 100 
        : item.discount
      const taxableAmount = baseAmount - discountValue
      
      if (isInterState) {
        return [
          (index + 1).toString(),
          item.item_name,
          item.hsn_code || '-',
          item.quantity.toString(),
          item.unit,
          formatCurrencyPlain(item.rate),
          `${item.tax_rate}%`,
          formatCurrencyPlain(item.total),
        ]
      }
      return [
        (index + 1).toString(),
        item.item_name,
        item.hsn_code || '-',
        item.quantity.toString(),
        item.unit,
        formatCurrencyPlain(item.rate),
        `${(item.tax_rate / 2).toFixed(1)}%`,
        `${(item.tax_rate / 2).toFixed(1)}%`,
        formatCurrencyPlain(item.total),
      ]
    })

    autoTable(doc, {
      startY: yPos,
      head: [tableColumns],
      body: tableBody,
      theme: 'plain',
      styles: {
        fontSize: 9,
        cellPadding: 4,
        textColor: [17, 24, 39],
        lineColor: [229, 231, 235],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [249, 250, 251],
        textColor: [107, 114, 128],
        fontStyle: 'bold',
        fontSize: 8,
      },
      columnStyles: isInterState
        ? {
            0: { cellWidth: 10, halign: 'center' },
            1: { cellWidth: 55 },
            2: { cellWidth: 20, halign: 'center' },
            3: { cellWidth: 15, halign: 'center' },
            4: { cellWidth: 15, halign: 'center' },
            5: { cellWidth: 25, halign: 'right' },
            6: { cellWidth: 15, halign: 'center' },
            7: { cellWidth: 25, halign: 'right' },
          }
        : {
            0: { cellWidth: 10, halign: 'center' },
            1: { cellWidth: 45 },
            2: { cellWidth: 18, halign: 'center' },
            3: { cellWidth: 13, halign: 'center' },
            4: { cellWidth: 13, halign: 'center' },
            5: { cellWidth: 22, halign: 'right' },
            6: { cellWidth: 15, halign: 'center' },
            7: { cellWidth: 15, halign: 'center' },
            8: { cellWidth: 25, halign: 'right' },
          },
      margin: { left: margin, right: margin },
    })

    const finalY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

    const summaryX = pageWidth - margin - 70
    let summaryY = finalY

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)

    doc.text('Subtotal:', summaryX, summaryY)
    doc.setTextColor(17, 24, 39)
    doc.text(`₹ ${formatCurrencyPlain(invoiceData.subtotal)}`, pageWidth - margin, summaryY, { align: 'right' })
    summaryY += 6

    if (!isInterState) {
      doc.setTextColor(107, 114, 128)
      doc.text('CGST:', summaryX, summaryY)
      doc.setTextColor(17, 24, 39)
      doc.text(`₹ ${formatCurrencyPlain(invoiceData.cgst_amount)}`, pageWidth - margin, summaryY, { align: 'right' })
      summaryY += 6

      doc.setTextColor(107, 114, 128)
      doc.text('SGST:', summaryX, summaryY)
      doc.setTextColor(17, 24, 39)
      doc.text(`₹ ${formatCurrencyPlain(invoiceData.sgst_amount)}`, pageWidth - margin, summaryY, { align: 'right' })
      summaryY += 6
    } else {
      doc.setTextColor(107, 114, 128)
      doc.text('IGST:', summaryX, summaryY)
      doc.setTextColor(17, 24, 39)
      doc.text(`₹ ${formatCurrencyPlain(invoiceData.igst_amount)}`, pageWidth - margin, summaryY, { align: 'right' })
      summaryY += 6
    }

    if (invoiceData.round_off !== 0) {
      doc.setTextColor(107, 114, 128)
      doc.text('Round Off:', summaryX, summaryY)
      doc.setTextColor(17, 24, 39)
      doc.text(`₹ ${formatCurrencyPlain(invoiceData.round_off)}`, pageWidth - margin, summaryY, { align: 'right' })
      summaryY += 6
    }

    doc.setDrawColor(229, 231, 235)
    doc.line(summaryX - 5, summaryY, pageWidth - margin, summaryY)
    summaryY += 6

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(220, 38, 38)
    doc.text('Grand Total:', summaryX, summaryY)
    doc.text(`₹ ${formatCurrencyPlain(invoiceData.grand_total)}`, pageWidth - margin, summaryY, { align: 'right' })

    let leftY = finalY
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(107, 114, 128)
    doc.text('AMOUNT IN WORDS:', margin, leftY)
    
    leftY += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(17, 24, 39)
    const amountWords = numberToWords(Math.round(invoiceData.grand_total))
    const wordLines = doc.splitTextToSize(amountWords, contentWidth / 2)
    doc.text(wordLines, margin, leftY)

    leftY += wordLines.length * 5 + 8

    if (businessSettings.bank_name || businessSettings.account_number) {
      doc.setFillColor(249, 250, 251)
      doc.rect(margin, leftY - 4, contentWidth / 2 - 5, 28, 'F')
      
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(107, 114, 128)
      doc.text('BANK DETAILS:', margin + 4, leftY)
      
      leftY += 5
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(17, 24, 39)
      
      if (businessSettings.bank_name) {
        doc.text(`Bank: ${businessSettings.bank_name}`, margin + 4, leftY)
        leftY += 4
      }
      if (businessSettings.account_number) {
        doc.text(`A/C No: ${businessSettings.account_number}`, margin + 4, leftY)
        leftY += 4
      }
      if (businessSettings.ifsc_code) {
        doc.text(`IFSC: ${businessSettings.ifsc_code}`, margin + 4, leftY)
        leftY += 4
      }
      if (businessSettings.upi_id) {
        doc.text(`UPI: ${businessSettings.upi_id}`, margin + 4, leftY)
      }
    }

    const signatureY = doc.internal.pageSize.getHeight() - 35
    
    doc.setDrawColor(229, 231, 235)
    doc.line(pageWidth - margin - 60, signatureY + 15, pageWidth - margin, signatureY + 15)
    
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    doc.text('Authorized Signatory', pageWidth - margin - 30, signatureY + 22, { align: 'center' })

    if (invoiceData.terms) {
      const termsY = signatureY - 5
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(107, 114, 128)
      doc.text('Terms & Conditions:', margin, termsY)
      
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      const termLines = doc.splitTextToSize(invoiceData.terms, contentWidth / 2)
      doc.text(termLines.slice(0, 3), margin, termsY + 4)
    }

    doc.setFillColor(220, 38, 38)
    doc.rect(0, doc.internal.pageSize.getHeight() - 5, pageWidth, 5, 'F')

    doc.save(`Invoice_${invoiceData.invoice_number}.pdf`)
  }

  const generatePDFBlob = (
    invoiceData: InvoiceData,
    businessSettings: BusinessSettings
  ): Blob => {
    const doc = new jsPDF('p', 'mm', 'a4')
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 15
    const contentWidth = pageWidth - margin * 2
    let yPos = margin

    const isInterState = invoiceData.party_state_code !== businessSettings.state_code

    doc.setFillColor(220, 38, 38)
    doc.rect(0, 0, pageWidth, 8, 'F')

    yPos = 20
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(17, 24, 39)
    doc.text(businessSettings.business_name, margin, yPos)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    yPos += 6
    
    if (businessSettings.address) {
      doc.text(businessSettings.address, margin, yPos)
      yPos += 4
    }
    
    const cityStateLine = [businessSettings.city, businessSettings.state, businessSettings.pincode]
      .filter(Boolean)
      .join(', ')
    if (cityStateLine) {
      doc.text(cityStateLine, margin, yPos)
      yPos += 4
    }

    if (businessSettings.gst_number) {
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(17, 24, 39)
      doc.text(`GSTIN: ${businessSettings.gst_number}`, margin, yPos)
    }

    const invoiceTypeLabel = {
      sales: 'TAX INVOICE',
      purchase: 'PURCHASE BILL',
      quotation: 'QUOTATION',
    }[invoiceData.invoice_type] || 'TAX INVOICE'

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(220, 38, 38)
    doc.text(invoiceTypeLabel, pageWidth - margin, 20, { align: 'right' })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    doc.text(`Invoice No: ${invoiceData.invoice_number}`, pageWidth - margin, 28, { align: 'right' })
    doc.text(`Date: ${formatDatePlain(invoiceData.invoice_date)}`, pageWidth - margin, 33, { align: 'right' })

    yPos = 55
    doc.setDrawColor(229, 231, 235)
    doc.line(margin, yPos, pageWidth - margin, yPos)
    yPos += 8

    doc.setFillColor(249, 250, 251)
    doc.rect(margin, yPos - 4, contentWidth / 2 - 5, 30, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    doc.text('BILL TO:', margin + 4, yPos)
    
    yPos += 5
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(17, 24, 39)
    doc.text(invoiceData.party_name || 'Cash Sale', margin + 4, yPos)

    yPos = 95
    
    const tableColumns = isInterState
      ? ['#', 'Item', 'HSN', 'Qty', 'Rate', 'IGST', 'Amount']
      : ['#', 'Item', 'HSN', 'Qty', 'Rate', 'CGST', 'SGST', 'Amount']

    const tableBody = invoiceData.items.map((item, index) => {
      if (isInterState) {
        return [
          (index + 1).toString(),
          item.item_name,
          item.hsn_code || '-',
          item.quantity.toString(),
          formatCurrencyPlain(item.rate),
          `${item.tax_rate}%`,
          formatCurrencyPlain(item.total),
        ]
      }
      return [
        (index + 1).toString(),
        item.item_name,
        item.hsn_code || '-',
        item.quantity.toString(),
        formatCurrencyPlain(item.rate),
        `${(item.tax_rate / 2).toFixed(1)}%`,
        `${(item.tax_rate / 2).toFixed(1)}%`,
        formatCurrencyPlain(item.total),
      ]
    })

    autoTable(doc, {
      startY: yPos,
      head: [tableColumns],
      body: tableBody,
      theme: 'plain',
      styles: {
        fontSize: 9,
        cellPadding: 4,
        textColor: [17, 24, 39],
      },
      headStyles: {
        fillColor: [249, 250, 251],
        textColor: [107, 114, 128],
        fontStyle: 'bold',
      },
      margin: { left: margin, right: margin },
    })

    const finalY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(220, 38, 38)
    doc.text('Grand Total:', pageWidth - margin - 70, finalY)
    doc.text(`₹ ${formatCurrencyPlain(invoiceData.grand_total)}`, pageWidth - margin, finalY, { align: 'right' })

    doc.setFillColor(220, 38, 38)
    doc.rect(0, doc.internal.pageSize.getHeight() - 5, pageWidth, 5, 'F')

    return doc.output('blob')
  }

  return { generatePDF, generatePDFBlob }
}

export type { InvoiceData, InvoiceItem, BusinessSettings }
