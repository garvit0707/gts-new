import { ref, reactive } from 'vue'

export interface ToastMessage {
  id: string
  text: string
  color?: 'success' | 'error' | 'warning' | 'info' | 'primary'
  timeout?: number
  icon?: string
  closable?: boolean
}

// Global toast state
const toastQueue = ref<ToastMessage[]>([])
let toastIdCounter = 0

export function useToast() {
  // Generate unique ID for each toast
  const generateId = (): string => {
    return `toast-${++toastIdCounter}-${Date.now()}`
  }

  // Show a toast message
  const show = (message: string | Omit<ToastMessage, 'id'>) => {
    const toastMessage: ToastMessage = typeof message === 'string' 
      ? {
          id: generateId(),
          text: message,
          color: 'info',
          timeout: 4000,
          closable: true
        }
      : {
          id: generateId(),
          color: 'info',
          timeout: 4000,
          closable: true,
          ...message
        }

    toastQueue.value.push(toastMessage)
    
    // Auto-remove after timeout if specified
    if (toastMessage.timeout && toastMessage.timeout > 0) {
      setTimeout(() => {
        remove(toastMessage.id)
      }, toastMessage.timeout)
    }
  }

  // Show success toast
  const success = (text: string, options?: Partial<Omit<ToastMessage, 'id' | 'text' | 'color'>>) => {
    show({
      text,
      color: 'success',
      icon: 'mdi-check-circle',
      timeout: 3000,
      ...options
    })
  }

  // Show error toast
  const error = (text: string, options?: Partial<Omit<ToastMessage, 'id' | 'text' | 'color'>>) => {
    show({
      text,
      color: 'error',
      icon: 'mdi-alert-circle',
      timeout: 5000,
      ...options
    })
  }

  // Show warning toast
  const warning = (text: string, options?: Partial<Omit<ToastMessage, 'id' | 'text' | 'color'>>) => {
    show({
      text,
      color: 'warning',
      icon: 'mdi-alert',
      timeout: 4000,
      ...options
    })
  }

  // Show info toast
  const info = (text: string, options?: Partial<Omit<ToastMessage, 'id' | 'text' | 'color'>>) => {
    show({
      text,
      color: 'info',
      icon: 'mdi-information',
      timeout: 4000,
      ...options
    })
  }

  // Remove a specific toast
  const remove = (id: string) => {
    const index = toastQueue.value.findIndex(toast => toast.id === id)
    if (index > -1) {
      toastQueue.value.splice(index, 1)
    }
  }

  // Clear all toasts
  const clear = () => {
    toastQueue.value.splice(0)
  }

  return {
    // State
    queue: toastQueue,
    
    // Methods
    show,
    success,
    error,
    warning,
    info,
    remove,
    clear
  }
}