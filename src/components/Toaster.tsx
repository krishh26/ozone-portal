import { useEffect, useState } from "react";
import { CheckIcon, XIcon } from "./icons";
import { dismissToast, subscribeToasts, type ToastItem } from "../lib/toast";

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => subscribeToasts(setItems), []);

  if (!items.length) return null;

  return (
    <div className="pointer-events-none fixed top-4 right-4 z-[80] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          role={item.kind === "error" ? "alert" : "status"}
          className={`pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 text-sm text-white shadow-lg ${
            item.kind === "success" ? "bg-emerald-700" : "bg-red-700"
          }`}
        >
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/15">
            {item.kind === "success" ? <CheckIcon className="h-3.5 w-3.5" /> : <XIcon className="h-3.5 w-3.5" />}
          </span>
          <p className="min-w-0 flex-1 leading-5">{item.message}</p>
          <button
            type="button"
            className="shrink-0 rounded-md p-0.5 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Dismiss"
            onClick={() => dismissToast(item.id)}
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
