import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  const result = twMerge(clsx(inputs))
  // Debug: Log if we detect class duplication
  if (result.includes('h-6 h-6') || result.includes('w-6 w-6') || result.includes('p-0 p-0')) {
    console.warn('Class duplication detected in cn():', { inputs, result })
  }
  return result
}