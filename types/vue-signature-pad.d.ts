declare module 'vue-signature-pad' {
  import { DefineComponent } from 'vue'
  
  interface SignaturePadOptions {
    onBegin?: () => void
    onEnd?: () => void
  }
  
  interface SignaturePadInstance {
    saveSignature(): {
      isEmpty: boolean
      data: string
    }
    undoSignature(): void
    clearSignature(): void
    resizeCanvas(): void
  }
  
  const VueSignaturePad: DefineComponent<{
    width?: string | number
    height?: string | number
    customStyle?: Record<string, string>
    options?: SignaturePadOptions
  }>
  
  export default VueSignaturePad
}