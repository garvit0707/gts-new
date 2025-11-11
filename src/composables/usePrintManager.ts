import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

// Conditional imports for client-side print functionality
let JSPM: any = null
let jsPDF: any = null

// Initialize imports asynchronously (no top-level await)
if (process.client) {
  // Load JSPrintManager
  import('jsprintmanager')
    .then(module => {
      JSPM = module
    })
    .catch(error => {
      console.warn('JSPrintManager not available:', error)
    })

  // Load jsPDF
  import('jspdf')
    .then(module => {
      jsPDF = module.jsPDF
    })
    .catch(error => {
      console.warn('jsPDF not available:', error)
    })
}

export const usePrintManager = () => {
  const route = useRoute()
  
  const jspmStatus = ref(false)
  const printers = ref<string[]>([])
  const selectedPrinterValue = ref('')

  const selectedPrinter = computed({
    get: () => selectedPrinterValue.value,
    set: (val) => selectedPrinterValue.value = val
  })

  const port = computed(() => route.query.port || 25443)
  const rotate = computed(() => route.query.rotate)
  const test_courier = computed(() => route.query.test_courier)

  const onInit = () => {
    if (!JSPM) {
      console.warn('JSPrintManager not available - print functionality disabled')
      return
    }
    
    JSPM.JSPrintManager.auto_reconnect = true
    console.log(`we are looking at port: ${port.value}`)
    JSPM.JSPrintManager.start(true, 'localhost', Number(port.value))
    
    JSPM.JSPrintManager.WS.onOpen = () => {
      console.info(`in Open ${JSPM.WSStatus[JSPM.JSPrintManager.WS.status]}`)
      jspmStatus.value = JSPM.WSStatus[JSPM.JSPrintManager.WS.status] === 'Open'
    }

    JSPM.JSPrintManager.WS.onClose = () => {
      jspmStatus.value = JSPM.WSStatus[JSPM.JSPrintManager.WS.status] === 'Open'
    }

    JSPM.JSPrintManager.WS.onStatusChanged = () => {
      jspmStatus.value = JSPM.WSStatus[JSPM.JSPrintManager.WS.status] === 'Open'
      getPrinters().then((p) => {
        printers.value = p
      })
    }
  }

  const getPrinters = (): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const printerList: string[] = []
      if (!JSPM) {
        resolve(printerList)
        return
      }
      
      if (JSPM.JSPrintManager.websocket_status === JSPM.WSStatus.Open) {
        JSPM.JSPrintManager.getPrinters()
          .then((myPrinters) => {
            console.log(myPrinters)
            resolve(myPrinters)
          })
          .catch((e) => reject(e))
      } else {
        resolve(printerList)
      }
    })
  }

  const logPrintJobTrace = (data: any) => {
    console.info(data)
  }

  const loadImageFormatUPS = async (data: { labelBase64: string; labelFormat: string }, elem: HTMLImageElement, format?: string): Promise<ArrayBuffer> => {
    return new Promise((resolve, reject) => {
      if (!jsPDF) {
        reject(new Error('jsPDF not available'))
        return
      }
      
      elem.onload = () => {
        console.log('we are loading in async code!!')
        let formatArray: [number, number] = [100, 162]

        if (format) {
          const [width, height] = format.split(',')
          if (width && height) {
            formatArray = [Number(width), Number(height)]
          }
        }

        const doc = new jsPDF({
          orientation: 'l',
          unit: 'mm',
          format: formatArray
        })
        const pageWidth = doc.internal.pageSize.getWidth()
        const pageHeight = doc.internal.pageSize.getHeight()
        console.log(pageWidth, pageHeight)

        doc.addImage(
          data.labelBase64,
          data.labelFormat,
          0,
          0,
          pageWidth,
          pageHeight,
          undefined,
          'NONE',
          0
        )

        console.log('we are resolving')
        resolve(Buffer.from(doc.output('arraybuffer')))
      }
      elem.onerror = reject
      console.log('setting source')
      elem.src = `data:image/${data.labelFormat};base64,${data.labelBase64}`
    })
  }

  const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
    const binaryString = atob(base64)
    const len = binaryString.length
    const bytes = new Uint8Array(len)
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }
    return bytes.buffer
  }

  const printALabel = async (labelBase64: string | Blob, labelFormat: string, filePrefix = 'label') => {
    if (!JSPM) {
      console.warn('JSPrintManager not available - cannot print')
      return
    }
    
    const cpj = new JSPM.ClientPrintJob()

    if (selectedPrinter.value) {
      cpj.clientPrinter = new JSPM.InstalledPrinter(selectedPrinter.value)
    } else {
      cpj.clientPrinter = new JSPM.DefaultPrinter()
    }

    if (labelBase64) {
      console.log(`printing ${filePrefix}.${labelFormat}`)

      const file_ext = labelFormat.toLowerCase()
      let my_file: any

      if (file_ext === 'pdf') {
        console.log('in pdf')
        my_file = new JSPM.PrintFilePDF(
          Buffer.from(labelBase64 as string, 'base64'),
          JSPM.FileSourceType.BLOB,
          `${filePrefix}.${file_ext}`,
          1
        )

        if (rotate.value) {
          my_file.printRotation = 'Rot90'
        }
      } else if (file_ext === 'zplii') {
        console.log('in zplii')
        console.log(Buffer.from(labelBase64 as string, 'base64'))

        cpj.binaryPrinterCommands = new Uint8Array(
          base64ToArrayBuffer(labelBase64 as string)
        )

        if (rotate.value && my_file) {
          my_file.printRotation = 'Rot90'
        }
      } else if (file_ext === 'blobpdf') {
        console.log('in blob pdf')
        my_file = new JSPM.PrintFilePDF(
          labelBase64,
          JSPM.FileSourceType.BLOB,
          `${filePrefix}.${file_ext}`,
          1
        )

        if (rotate.value) {
          my_file.printRotation = 'Rot90'
        }
      } else if (file_ext === 'tif') {
        console.log(' in tif')
        my_file = new JSPM.PrintFileTIF(
          Buffer.from(labelBase64 as string, 'base64'),
          JSPM.FileSourceType.BLOB,
          `${filePrefix}.${file_ext}-PO=L`,
          1
        )
      } else if (file_ext === 'txt') {
        console.log('in txt')
        my_file = new JSPM.PrintFileTXT(
          Buffer.from(labelBase64 as string, 'base64'),
          JSPM.FileSourceType.BLOB,
          `${filePrefix}.${file_ext}-PO=L`,
          1
        )
      } else {
        console.log('in default format')
        let myFileName = `${filePrefix}-PO=L.${file_ext}`

        if (test_courier.value) {
          const img = new Image()
          const buffer = await loadImageFormatUPS(
            { labelBase64: labelBase64 as string, labelFormat },
            img
          )
          my_file = new JSPM.PrintFilePDF(
            buffer,
            JSPM.FileSourceType.BLOB,
            `${filePrefix}-PO=L.pdf`,
            1
          )
        } else {
          console.log(
            `our filename is ${myFileName} and are we using test_courier settings: ${test_courier.value}`
          )
          my_file = new JSPM.PrintFile(
            Buffer.from(labelBase64 as string, 'base64'),
            JSPM.FileSourceType.BLOB,
            myFileName,
            1
          )
        }
      }

      if (my_file) {
        cpj.files.push(my_file)
      }

      cpj.onUpdated = (data: any) => {
        logPrintJobTrace(data)
      }

      cpj.onFinished = (data: any) => {
        logPrintJobTrace(data)
      }

      cpj.sendToClient()
    }
  }

  onMounted(() => {
    onInit()
  })

  return {
    jspmStatus,
    printers,
    selectedPrinter,
    port,
    rotate,
    test_courier,
    getPrinters,
    printALabel,
    loadImageFormatUPS,
    onInit
  }
}