// Conditional imports for client-side only
let jsPDF: any = null
let JsBarcode: any = null

if (process.client) {
  try {
    import('jspdf').then(module => {
      jsPDF = module.jsPDF
    })
    import('jsbarcode').then(module => {
      JsBarcode = module.default
    })
  } catch (error) {
    console.warn('PDF/Barcode modules not available:', error)
  }
}

export default class DivLabelCreator {
  private doc: jsPDF
  private orientation: 'portrait' | 'landscape'
  private currentY: number
  private pageCount: number

  constructor(orientation: 'portrait' | 'landscape' = 'portrait') {
    if (!jsPDF) {
      throw new Error('jsPDF not available - client-side only')
    }
    
    this.orientation = orientation
    this.doc = new jsPDF({
      orientation: orientation,
      unit: 'in',
      format: [4, 2] // 4x2 inch label
    })
    this.currentY = 0
    this.pageCount = 0
  }

  addLabelFromElement(dividerName: string) {
    if (this.pageCount > 0) {
      this.doc.addPage()
    }
    
    this.drawDivider(dividerName)
    this.pageCount++
  }

  private drawDivider(dividerName: string) {
    const pageWidth = this.doc.internal.pageSize.getWidth()
    const pageHeight = this.doc.internal.pageSize.getHeight()
    
    // Center the text on the label
    this.doc.setFontSize(48)
    
    // Calculate text dimensions for centering
    const textWidth = this.doc.getTextWidth(dividerName)
    const x = (pageWidth - textWidth) / 2
    const y = pageHeight / 2
    
    // Draw the divider name
    this.doc.text(dividerName, x, y)
    
    // Generate and add barcode
    if (dividerName && JsBarcode) {
      const canvas = document.createElement('canvas')
      JsBarcode(canvas, dividerName, {
        format: 'CODE128',
        height: 40,
        displayValue: true,
        fontSize: 14,
        margin: 10
      })

      // Add barcode image to PDF centered at bottom
      const barcodeWidth = 2.5
      const barcodeHeight = 0.6
      const barcodeX = (pageWidth - barcodeWidth) / 2
      const barcodeY = pageHeight - 1
      
      this.doc.addImage(
        canvas.toDataURL('image/png'),
        'PNG',
        barcodeX,
        barcodeY,
        barcodeWidth,
        barcodeHeight
      )
    }
  }

  toBlob(): Blob {
    const pdfOutput = this.doc.output('blob')
    return pdfOutput
  }

  toPDF(): jsPDF {
    return this.doc
  }

  save(filename?: string) {
    const defaultFilename = `divider_labels_${new Date().getTime()}.pdf`
    this.doc.save(filename || defaultFilename)
  }

  // Static method to create a single label
  static createSingleLabel(dividerName: string): Blob {
    const creator = new DivLabelCreator('landscape')
    creator.addLabelFromElement(dividerName)
    return creator.toBlob()
  }

  // Static method to create multiple labels
  static createMultipleLabels(dividerNames: string[]): Blob {
    const creator = new DivLabelCreator('landscape')
    dividerNames.forEach(name => {
      creator.addLabelFromElement(name)
    })
    return creator.toBlob()
  }
}