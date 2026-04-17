import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error:   (msg) => addToast(msg, 'error'),
    info:    (msg) => addToast(msg, 'info'),
    warning: (msg) => addToast(msg, 'warning'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

const icons = {
  success: '✅',
  error:   '❌',
  info:    '⛽',
  warning: '⚠️',
};

const colors = {
  success: 'border-green-500 bg-green-950/90',
  error:   'border-red-500 bg-red-950/90',
  info:    'border-fuel-500 bg-slate-900/95',
  warning: 'border-yellow-500 bg-yellow-950/90',
};

const ToastContainer = ({ toasts, onRemove }) => (
  <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
    {toasts.map((t) => (
      <div
        key={t.id}
        className={`toast-enter flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md
          shadow-2xl pointer-events-auto cursor-pointer ${colors[t.type]}`}
        onClick={() => onRemove(t.id)}
      >
        <span className="text-lg leading-none mt-0.5">{icons[t.type]}</span>
        <p className="text-sm font-body text-slate-200 leading-snug flex-1">{t.message}</p>
        <button className="text-slate-500 hover:text-slate-300 text-xs ml-auto leading-none">✕</button>
      </div>
    ))}
  </div>
);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
