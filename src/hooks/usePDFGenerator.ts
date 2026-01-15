'use client'

import { useCallback } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatCurrency, formatDate } from '@/lib/constants'
import type { Tables } from '@/types/database'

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
  terms_and_conditions?: string | null
}

interface InvoiceItem {
  item_name: string
  hsn_code?: string | null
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
  party_name?: string | null
  party_address?: string | null
  party_gst?: string | null
  party_state?: string | null
  party_state_code?: string | null
  subtotal: number
  discount_amount: number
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

const numberToWords = (num: number): string => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
  
  if (num === 0) return 'Zero'
  
  const convert = (n: number): string => {
    if (n < 20) return ones[n]
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '')
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + convert(n % 100) : '')
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '')
    if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '')
    return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '')
  }
  
  const rupees = Math.floor(num)
  const paise = Math.round((num - rupees) * 100)
  
  let result = 'Rupees ' + convert(rupees)
  if (paise > 0) {
    result += ' and ' + convert(paise) + ' Paise'
  }
  return result + ' Only'
}

export function usePDFGenerator() {
  const generatePDF = useCallback((
    invoice: InvoiceData,
    business: BusinessSettings,
    action: 'download' | 'blob' = 'download'
  ): Blob | void => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 15
    const contentWidth = pageWidth - margin * 2
    let y = margin

    doc.setFillColor(220, 38, 38)
    doc.rect(0, 0, pageWidth, 35, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(22)
    doc.setFont('helvetica', 'bold')
    doc.text(business.business_name, margin, 18)
    
    if (business.gst_number) {
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.text(`GSTIN: ${business.gst_number}`, margin, 26)
    }

    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    const invoiceTitle = invoice.invoice_type === 'sales' ? 'TAX INVOICE' : 
                         invoice.invoice_type === 'purchase' ? 'PURCHASE BILL' :
                         invoice.invoice_type === 'quotation' ? 'QUOTATION' : 'INVOICE'
    const titleWidth = doc.getTextWidth(invoiceTitle)
    doc.text(invoiceTitle, pageWidth - margin - titleWidth, 18)
    
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(invoice.invoice_number, pageWidth - margin - doc.getTextWidth(invoice.invoice_number), 26)

    y = 45

    doc.setTextColor(0, 0, 0)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Bill From:', margin, y)
    doc.setFont('helvetica', 'normal')
    doc.text(business.business_name, margin, y + 5)
    
    let fromY = y + 10
    if (business.address) {
      doc.text(business.address, margin, fromY)
      fromY += 4
    }
    const cityState = [business.city, business.state, business.pincode].filter(Boolean).join(', ')
    if (cityState) {
      doc.text(cityState, margin, fromY)
      fromY += 4
    }
    if (business.phone) {
      doc.text(`Phone: ${business.phone}`, margin, fromY)
      fromY += 4
    }
    if (business.email) {
      doc.text(`Email: ${business.email}`, margin, fromY)
    }

    const billToX = pageWidth / 2 + 5
    doc.setFont('helvetica', 'bold')
    doc.text('Bill To:', billToX, y)
    doc.setFont('helvetica', 'normal')
    doc.text(invoice.party_name || 'Cash Sale', billToX, y + 5)
    
    let toY = y + 10
    if (invoice.party_address) {
      const addressLines = doc.splitTextToSize(invoice.party_address, contentWidth / 2 - 10)
      doc.text(addressLines, billToX, toY)
      toY += addressLines.length * 4
    }
    if (invoice.party_state) {
      doc.text(`${invoice.party_state} (${invoice.party_state_code || ''})`, billToX, toY)
      toY += 4
    }
    if (invoice.party_gst) {
      doc.text(`GSTIN: ${invoice.party_gst}`, billToX, toY)
    }

    y = Math.max(fromY, toY) + 10

    doc.setFillColor(245, 245, 245)
    doc.rect(margin, y, contentWidth, 12, 'F')
    doc.setDrawColor(200, 200, 200)
    doc.rect(margin, y, contentWidth, 12, 'S')
    
    doc.setFontSize(9)
    doc.setTextColor(80, 80, 80)
    doc.text(`Invoice Date: ${formatDate(invoice.invoice_date)}`, margin + 5, y + 8)
    if (invoice.due_date) {
      doc.text(`Due Date: ${formatDate(invoice.due_date)}`, margin + 70, y + 8)
    }
    doc.text(`Place of Supply: ${invoice.party_state || business.state}`, pageWidth - margin - 60, y + 8)

    y += 20

    const isInterState = invoice.igst_amount > 0
    const tableHeaders = isInterState 
      ? [['#', 'Item', 'HSN', 'Qty', 'Unit', 'Rate', 'IGST %', 'IGST Amt', 'Total']]
      : [['#', 'Item', 'HSN', 'Qty', 'Unit', 'Rate', 'CGST %', 'SGST %', 'Total']]

    const tableBody = invoice.items.map((item, index) => {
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
          formatCurrency(item.rate).replace('₹', ''),
          `${item.tax_rate}%`,
          formatCurrency(item.igst_amount).replace('₹', ''),
          formatCurrency(item.total).replace('₹', ''),
        ]
      }
      return [
        (index + 1).toString(),
        item.item_name,
        item.hsn_code || '-',
        item.quantity.toString(),
        item.unit,
        formatCurrency(item.rate).replace('₹', ''),
        `${item.tax_rate / 2}%`,
        `${item.tax_rate / 2}%`,
        formatCurrency(item.total).replace('₹', ''),
      ]
    })

    autoTable(doc, {
      head: tableHeaders,
      body: tableBody,
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      headStyles: {
        fillColor: [220, 38, 38],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
        halign: 'center',
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [50, 50, 50],
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 8 },
        1: { cellWidth: 'auto' },
        2: { halign: 'center', cellWidth: 18 },
        3: { halign: 'center', cellWidth: 12 },
        4: { halign: 'center', cellWidth: 12 },
        5: { halign: 'right', cellWidth: 22 },
        6: { halign: 'center', cellWidth: 16 },
        7: { halign: 'right', cellWidth: 22 },
        8: { halign: 'right', cellWidth: 25 },
      },
      alternateRowStyles: {
        fillColor: [250, 250, 250],
      },
    })

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

    const summaryX = pageWidth - margin - 70
    doc.setFontSize(9)
    doc.setTextColor(80, 80, 80)
    
    const summaryItems = [
      { label: 'Subtotal:', value: formatCurrency(invoice.subtotal) },
    ]
    
    if (invoice.discount_amount > 0) {
      summaryItems.push({ label: 'Discount:', value: `- ${formatCurrency(invoice.discount_amount)}` })
    }
    
    if (isInterState) {
      summaryItems.push({ label: 'IGST:', value: formatCurrency(invoice.igst_amount) })
    } else {
      summaryItems.push({ label: 'CGST:', value: formatCurrency(invoice.cgst_amount) })
      summaryItems.push({ label: 'SGST:', value: formatCurrency(invoice.sgst_amount) })
    }
    
    if (invoice.round_off !== 0) {
      summaryItems.push({ label: 'Round Off:', value: formatCurrency(invoice.round_off) })
    }
    
    summaryItems.forEach((item) => {
      doc.setFont('helvetica', 'normal')
      doc.text(item.label, summaryX, y)
      doc.text(item.value, pageWidth - margin, y, { align: 'right' })
      y += 5
    })

    doc.setFillColor(220, 38, 38)
    doc.rect(summaryX - 5, y - 2, 75, 10, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('Grand Total:', summaryX, y + 5)
    doc.text(formatCurrency(invoice.grand_total), pageWidth - margin, y + 5, { align: 'right' })

    y += 15
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.text('Amount in Words:', margin, y)
    doc.setFont('helvetica', 'normal')
    const amountWords = numberToWords(invoice.grand_total)
    const wordsLines = doc.splitTextToSize(amountWords, contentWidth - 30)
    doc.text(wordsLines, margin + 28, y)
    
    y += wordsLines.length * 4 + 10

    if (business.bank_name || business.account_number || business.ifsc_code || business.upi_id) {
      doc.setFillColor(245, 245, 245)
      doc.rect(margin, y, contentWidth / 2 - 5, 30, 'F')
      
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('Bank Details:', margin + 3, y + 6)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      
      let bankY = y + 11
      if (business.bank_name) {
        doc.text(`Bank: ${business.bank_name}`, margin + 3, bankY)
        bankY += 4
      }
      if (business.account_number) {
        doc.text(`A/C No: ${business.account_number}`, margin + 3, bankY)
        bankY += 4
      }
      if (business.ifsc_code) {
        doc.text(`IFSC: ${business.ifsc_code}`, margin + 3, bankY)
        bankY += 4
      }
      if (business.upi_id) {
        doc.text(`UPI: ${business.upi_id}`, margin + 3, bankY)
      }
    }

    const sigBoxX = pageWidth / 2 + 5
    doc.setDrawColor(200, 200, 200)
    doc.rect(sigBoxX, y, contentWidth / 2 - 5, 30, 'S')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text('For ' + business.business_name, sigBoxX + 3, y + 6)
    doc.text('Authorized Signatory', sigBoxX + 3, y + 26)

    y += 38

    if (invoice.terms || business.terms_and_conditions) {
      const termsText = invoice.terms || business.terms_and_conditions || ''
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.text('Terms & Conditions:', margin, y)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(100, 100, 100)
      const termsLines = doc.splitTextToSize(termsText, contentWidth)
      doc.text(termsLines, margin, y + 4)
    }

    doc.setFontSize(7)
    doc.setTextColor(150, 150, 150)
    doc.text('This is a computer-generated invoice.', pageWidth / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' })

    if (action === 'blob') {
      return doc.output('blob')
    }

    doc.save(`${invoice.invoice_number}.pdf`)
  }, [])

  const shareInvoice = useCallback(async (
    invoice: InvoiceData,
    business: BusinessSettings,
    shareType: 'native' | 'whatsapp' | 'copy' = 'native'
  ) => {
    const shareUrl = `${window.location.origin}/invoice/${invoice.invoice_number}`
    const shareTitle = `Invoice ${invoice.invoice_number}`
    const shareText = `Invoice from ${business.business_name}\nAmount: ${formatCurrency(invoice.grand_total)}\nDate: ${formatDate(invoice.invoice_date)}`

    if (shareType === 'whatsapp') {
      const phoneNumber = ''
      const whatsappMessage = `Hi,\n\nPlease find below the invoice details:\n\n*Invoice:* ${invoice.invoice_number}\n*Amount:* ${formatCurrency(invoice.grand_total)}\n*Date:* ${formatDate(invoice.invoice_date)}\n\nFrom: ${business.business_name}\n\nThank you for your business!`
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(whatsappMessage)}`
      window.parent.postMessage({ type: "OPEN_EXTERNAL_URL", data: { url: whatsappUrl } }, "*")
      return
    }

    if (shareType === 'copy') {
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`)
        return { success: true, message: 'Invoice details copied to clipboard!' }
      } catch {
        return { success: false, message: 'Failed to copy to clipboard' }
      }
    }

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        })
        return { success: true }
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          return { success: false, message: 'Sharing failed' }
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`)
        return { success: true, message: 'Link copied to clipboard!' }
      } catch {
        return { success: false, message: 'Sharing not supported on this device' }
      }
    }
  }, [])

  return { generatePDF, shareInvoice, numberToWords }
}
