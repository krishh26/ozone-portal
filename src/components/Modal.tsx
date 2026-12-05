import { useEffect, useId, type ReactNode } from "react";
import { IconButton } from "./IconButton";
import { XIcon } from "./icons";

const sizes = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-xl",
};

interface ModalProps {
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  closeDisabled?: boolean;
  size?: keyof typeof sizes;
  padded?: boolean;
}

export function Modal({
  title,
  subtitle,
  children,
  footer,
  onClose,
  closeDisabled,
  size = "md",
  padded = true,
}: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !closeDisabled) onClose();
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [closeDisabled, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 px-4 py-6 backdrop-blur-[2px]"
      onClick={() => {
        if (!closeDisabled) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flex max-h-[90vh] w-full ${sizes[size]} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle ? <div className="mt-1 text-sm text-slate-500">{subtitle}</div> : null}
          </div>
          <IconButton icon={<XIcon />} label="Close" onClick={onClose} disabled={closeDisabled} />
        </div>
        {children != null ? (
          <div className={`min-h-0 flex-1 overflow-auto ${padded ? "px-5 py-4" : ""}`}>{children}</div>
        ) : null}
        {footer ? (
          <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}

export function DetailRow({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-slate-100 py-3 last:border-0 sm:grid-cols-[132px_1fr] sm:items-start sm:gap-4">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">{label}</dt>
      <dd className="min-w-0 text-sm leading-6 text-slate-800">{children || "—"}</dd>
    </div>
  );
}
