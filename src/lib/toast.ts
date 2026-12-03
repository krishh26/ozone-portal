export type ToastKind = "success" | "error";

export type ToastItem = {
  id: string;
  kind: ToastKind;
  message: string;
};

type Listener = (items: ToastItem[]) => void;

const listeners = new Set<Listener>();
let items: ToastItem[] = [];

function emit() {
  for (const listener of listeners) listener(items);
}

function push(kind: ToastKind, message: string) {
  const text = message.trim();
  if (!text) return;
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  items = [...items, { id, kind, message: text }];
  emit();
  window.setTimeout(() => dismissToast(id), 4200);
}

export function dismissToast(id: string) {
  items = items.filter((item) => item.id !== id);
  emit();
}

export function subscribeToasts(listener: Listener) {
  listeners.add(listener);
  listener(items);
  return () => {
    listeners.delete(listener);
  };
}

export function toastSuccess(message: string) {
  push("success", message);
}

export function toastError(message: string) {
  push("error", message);
}

export function errorText(err: unknown, fallback: string) {
  if (err instanceof Error && err.message.trim()) return err.message;
  return fallback;
}
