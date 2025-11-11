import { defineStore } from 'pinia'

interface SnackbarState {
  show: boolean
  message: string
  color: string
  timeout: number
}

interface SnackbarOptions {
  message: string
  color?: string
  timeout?: number
}

export const useSnackbarStore = defineStore('snackbar', {
  state: (): SnackbarState => ({
    show: false,
    message: '',
    color: 'info',
    timeout: 4000
  }),

  actions: {
    showSnackbar(options: SnackbarOptions) {
      this.message = options.message
      this.color = options.color || 'info'
      this.timeout = options.timeout || 4000
      this.show = true
    },

    hideSnackbar() {
      this.show = false
    }
  }
})