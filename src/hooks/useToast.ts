import { useState, useCallback, useEffect } from 'react';

export type ToastSeverity = 'danger' | 'warning' | 'info' | 'success';

export interface ToastMessage {
  id: string;
  message: string;
  severity: ToastSeverity;
}

// Global state for toasts so we don't have multiple overlapping contexts for simplicity
let globalToasts: ToastMessage[] = [];
let listeners: Function[] = [];

function emitChange() {
  for (let listener of listeners) {
    listener(globalToasts);
  }
}

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>(globalToasts);

  useEffect(() => {
    listeners.push(setToasts);
    return () => {
      listeners = listeners.filter(l => l !== setToasts);
    };
  }, []);

  const addToast = useCallback((message: string, severity: ToastSeverity = 'info', duration = 5000) => {
    const id = Math.random().toString(36).substring(7);
    globalToasts = [...globalToasts, { id, message, severity }];
    emitChange();
    
    setTimeout(() => {
      globalToasts = globalToasts.filter(t => t.id !== id);
      emitChange();
    }, duration);
  }, []);

  const removeToast = useCallback((id: string) => {
    globalToasts = globalToasts.filter(t => t.id !== id);
    emitChange();
  }, []);

  return { toasts, addToast, removeToast };
};
