import { Buffer } from 'buffer'

export default defineNuxtPlugin(() => {
  if (process.client) {
    if (!globalThis.Buffer) {
      globalThis.Buffer = Buffer
      console.log('[Polyfills] Buffer polyfilled in client environment')
    }
  }
})
