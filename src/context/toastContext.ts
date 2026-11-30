import { createContext } from 'react'

export type ToastVariant = 'success' | 'info' | 'error'

export interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
