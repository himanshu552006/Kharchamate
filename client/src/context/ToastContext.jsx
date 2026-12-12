import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { LuCircleAlert, LuCircleCheck, LuTriangleAlert, LuX } from 'react-icons/lu';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

const STYLES = {
  success: { icon: LuCircleCheck, color: 'text-emerald-500' },
  warning: { icon: LuTriangleAlert, color: 'text-amber-500' },
  error: { icon: LuCircleAlert, color: 'text-red-500' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (message, type = 'success') => {
      const id = ++nextId.current;
      setToasts((t) => [...t.slice(-3), { id, message, type }]);
      setTimeout(() => dismiss(id), type === 'success' ? 3000 : 7000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="fixed inset-x-3 bottom-3 z-[60] flex flex-col gap-2 sm:left-auto sm:w-96">
        {toasts.map(({ id, message, type }) => {
          const { icon: Icon, color } = STYLES[type] || STYLES.success;
          return (
            <div key={id} className="card flex items-start gap-3 !p-3 shadow-lg">
              <Icon className={`mt-0.5 size-5 shrink-0 ${color}`} />
              <p className="flex-1 text-sm">{message}</p>
              <button className="icon-btn !p-1" onClick={() => dismiss(id)} aria-label="Dismiss">
                <LuX />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
