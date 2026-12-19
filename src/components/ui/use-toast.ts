import * as React from "react";

export interface ToastProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  duration?: number;
}

const TOAST_REMOVE_DELAY = 4000;

type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
};

type State = {
  toasts: ToasterToast[];
};

let count = 0;
function genId(): string {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();
const state: State = { toasts: [] };

export function add(args: ToastProps): string {
  const id = genId();
  const newToast: ToasterToast = { ...args, id };
  state.toasts.push(newToast);
  if (newToast.duration === 0) return id;
  const timeout = setTimeout(() => {
    dismiss(id);
  }, TOAST_REMOVE_DELAY);
  toastTimeouts.set(id, timeout);
  return id;
}

export function dismiss(toastId?: string): void {
  if (toastId) {
    const timeout = toastTimeouts.get(toastId);
    if (timeout) clearTimeout(timeout);
    toastTimeouts.delete(toastId);
    state.toasts = state.toasts.filter((t) => t.id !== toastId);
  } else {
    state.toasts.forEach(({ id }) => {
      const timeout = toastTimeouts.get(id);
      if (timeout) clearTimeout(timeout);
    });
    toastTimeouts.clear();
    state.toasts = [];
  }
}

export function update(id: string, props: Partial<ToastProps>): void {
  state.toasts = state.toasts.map((t) => (t.id === id ? { ...t, ...props } : t));
}

export function useToast() {
  return { state, add, dismiss, update };
}
