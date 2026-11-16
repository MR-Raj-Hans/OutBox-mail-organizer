import { createContext, useContext, useMemo, useState } from 'react';
import { Check, CircleAlert, X } from 'lucide-react';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = (message, kind = 'success') => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, message, kind }]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 4200);
  };
  const value = useMemo(() => toast, []);
  return <ToastContext.Provider value={value}>
    {children}
    <div className="toast-stack" aria-live="polite">{toasts.map((item) => <div className={`toast toast-${item.kind}`} key={item.id}>
      {item.kind === 'error' ? <CircleAlert size={17} /> : <Check size={17} />}<span>{item.message}</span>
      <button aria-label="Dismiss notification" onClick={() => setToasts((items) => items.filter((t) => t.id !== item.id))}><X size={15} /></button>
    </div>)}</div>
  </ToastContext.Provider>;
}

export const useToast = () => useContext(ToastContext);
