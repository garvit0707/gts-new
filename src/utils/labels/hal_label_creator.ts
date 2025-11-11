// Import jsPDF directly
import { jsPDF } from 'jspdf'

// JsBarcode needs to be imported conditionally for client-side only
let JsBarcode: any = null
if (process.client) {
  import('jsbarcode').then(module => {
    JsBarcode = module.default
  }).catch(err => {
    console.warn('JsBarcode not available:', err)
  })
}

interface HalLabel {
  trackingNumber: string
  uid?: string
  UID__c?: string
  consulate?: string
  product?: string
  awb?: string
  // Original format fields
  Name?: string
  Passport_Number__c?: string
  // HAL-optimized format fields
  name1?: string
  passportNumber?: string
  country?: string
  [key: string]: any
}

export default class HalLabelCreator {
  private doc: jsPDF
  private orientation: 'portrait' | 'landscape'
  private currentY: number
  private pageCount: number
  private static barcodeLoaded: Promise<any> | null = null

  // Static method to ensure JsBarcode is loaded
  private static async ensureBarcodeLoaded() {
    if (!process.client) return null
    
    if (!this.barcodeLoaded) {
      this.barcodeLoaded = import('jsbarcode').then(module => {
        JsBarcode = module.default
        return module.default
      })
    }
    
    return this.barcodeLoaded
  }

  constructor(orientation: 'portrait' | 'landscape' = 'portrait') {
    this.orientation = orientation
    
    // Create PDF with landscape orientation for HAL labels
    if (orientation === 'landscape') {
      this.doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [103, 164] // HAL label size in mm (matching the old code)
      })
    } else {
      this.doc = new jsPDF({
        orientation: 'portrait',
        unit: 'in',
        format: [4, 2] // 4x2 inch label
      })
    }
    
    this.currentY = 0
    this.pageCount = 0
  }

  async addLabelFromElement(element: HalLabel) {
    if (this.pageCount > 0) {
      this.doc.addPage()
    }
    
    await this.drawHAL(element)
    this.pageCount++
  }

  private async drawHAL(element: HalLabel) {
    // Ensure barcode library is loaded
    await HalLabelCreator.ensureBarcodeLoaded()
    
    // Check if JsBarcode is available
    if (!JsBarcode && process.client) {
      console.warn('JsBarcode not available, skipping barcode generation')
    }
    
    // For landscape HAL labels in mm
    const pageWidth = this.doc.internal.pageSize.getWidth()
    const pageHeight = this.doc.internal.pageSize.getHeight()
    
    // Parse tracking number
    const trackingNumber = element.trackingNumber || ''
    const beginning = trackingNumber.slice(0, -3)
    const last3 = trackingNumber.slice(-3)
    
    // Left side - vertical text (rotated 90 degrees)
    // Position for vertical text on the left side
    const leftX = 20 // mm from left edge
    const textY = pageHeight - 15 // Start from bottom
    
    // Draw tracking number with larger font
    this.doc.setFontSize(20)
    this.doc.text(`${beginning}  ${last3}`, leftX, textY, {
      angle: 90
    })
    
    // Draw additional fields with standard font
    this.doc.setFontSize(16)
    let yOffset = leftX + 15 // Start offset for additional fields
    
    // Display name field (support both formats)
    const name = element.Name || element.name1 || ''
    if (name) {
      this.doc.text(name.substring(0, 25), yOffset, textY, {
        angle: 90
      })
      yOffset += 10
    }
    
    // Display consulate/country field  
    const consulate = element.consulate || element.country || ''
    if (consulate) {
      this.doc.text(consulate.substring(0, 25), yOffset, textY, {
        angle: 90
      })
      yOffset += 10
    }
    
    // Display passport number field (support both formats)
    const passportNumber = element.Passport_Number__c || element.passportNumber || ''
    if (passportNumber) {
      this.doc.text(passportNumber.substring(0, 20), yOffset, textY, {
        angle: 90
      })
      yOffset += 10
    }
    
    // Also show product if available and no passport number
    if (!passportNumber && element.product) {
      this.doc.text(element.product.substring(0, 20), yOffset, textY, {
        angle: 90
      })
    }
    
    // Right side - barcode
    if ((element.uid || element.UID__c) && JsBarcode) {
      try {
        const canvas = document.createElement('canvas')
        const barcodeValue = element.uid || element.UID__c
        
        JsBarcode(canvas, barcodeValue, {
          format: 'CODE128',
          width: 2,
          height: 40,
          displayValue: true,
          fontSize: 12,
          margin: 5
        })
        
        // Add barcode image to PDF (positioned on the right side, rotated 90 degrees)
        // Convert from inches to mm (original uses 3, 2.5, 1.5, 1 in inches)
        const inchToMm = 25.4
        const barcodeX = 3 * inchToMm  // 76.2mm
        const barcodeY = 2.5 * inchToMm // 63.5mm
        const barcodeWidth = 1.5 * inchToMm // 38.1mm
        const barcodeHeight = 1 * inchToMm // 25.4mm
        
        this.doc.addImage(
          canvas.toDataURL('image/png'),
          'PNG',
          barcodeX,
          barcodeY,
          barcodeWidth,
          barcodeHeight,
          undefined,
          'FAST',
          90 // Rotate 90 degrees
        )
      } catch (error) {
        console.error('Error generating barcode:', error)
      }
    }
    
  }

  toBlob(): Blob {
    const pdfOutput = this.doc.output('blob')
    return pdfOutput
  }

  toPDF(): jsPDF {
    return this.doc
  }

  save(filename: string = 'hal_labels.pdf') {
    this.doc.save(filename)
  }

  // Static method to create a single label
  static async createSingleLabel(element: HalLabel): Promise<Blob> {
    const creator = new HalLabelCreator('landscape')
    await creator.addLabelFromElement(element)
    return creator.toBlob()
  }

  // Static method to create multiple labels
  static async createMultipleLabels(elements: HalLabel[]): Promise<Blob> {
    const creator = new HalLabelCreator('landscape')
    for (const element of elements) {
      await creator.addLabelFromElement(element)
    }
    return creator.toBlob()
  }
}