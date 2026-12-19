import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";

export interface ToastProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  duration?: number;
}

type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
};

type ToastContextValue = {
  toasts: ToasterToast[];
  add: (args: ToastProps) => string;
  dismiss: (toastId?: string) => void;
  update: (id: string, props: Partial<ToastProps>) => void;
};

const TOAST_REMOVE_DELAY = 4000;

let count = 0;
function genId(): string {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToasterToast[]>([]);
  const toastTimeouts = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = React.useCallback((toastId?: string): void => {
    if (toastId) {
      const timeout = toastTimeouts.current.get(toastId);
      if (timeout) clearTimeout(timeout);
      toastTimeouts.current.delete(toastId);
      setToasts((prev) => prev.filter((t) => t.id !== toastId));
    } else {
      toastTimeouts.current.forEach((timeout) => clearTimeout(timeout));
      toastTimeouts.current.clear();
      setToasts([]);
    }
  }, []);

  const add = React.useCallback((args: ToastProps): string => {
    const id = genId();
    const newToast: ToasterToast = { ...args, id };
    setToasts((prev) => [...prev, newToast]);
    if (newToast.duration === 0) return id;
    const timeout = setTimeout(() => {
      dismiss(id);
    }, TOAST_REMOVE_DELAY);
    toastTimeouts.current.set(id, timeout);
    return id;
  }, [dismiss]);

  const update = React.useCallback((id: string, props: Partial<ToastProps>): void => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, ...props } : t)));
  }, []);

  return (
    <ToastPrimitives.Provider>
      <ToastContext.Provider value={{ toasts, add, dismiss, update }}>
        {children}
      </ToastContext.Provider>
    </ToastPrimitives.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
