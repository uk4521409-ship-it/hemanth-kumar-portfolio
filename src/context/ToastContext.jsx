import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(null)

let toastCounter = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback(
    (message, variant = 'info', duration = 4000) => {
      const id = ++toastCounter
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }])
      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id)
        }, duration)
      }
      return id
    },
    [dismissToast]
  )

  const toast = {
    success: (msg, duration) => pushToast(msg, 'success', duration),
    error: (msg, duration = 5500) => pushToast(msg, 'error', duration),
    info: (msg, duration) => pushToast(msg, 'info', duration),
  }

  return (
    <ToastContext.Provider value={{ toasts, toast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider')
  }
  return ctx
}
