import { useEffect, useRef } from "react";
import { menuKeyFor, menuLabelFor, TYPE_MENU_GROUPS, type MenuType } from "./fields";
import { ChevronDownIcon, typeIcon } from "./gformIcons";
import type { FormField } from "../api/client";

interface QuestionTypeMenuProps {
  field: FormField;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (type: MenuType) => void;
}

export function QuestionTypeMenu({ field, open, onOpenChange, onSelect }: QuestionTypeMenuProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = menuKeyFor(field);
  const CurrentIcon = typeIcon(current);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) onOpenChange(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onOpenChange(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  return (
    <div className="gform-type-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`gform-type-btn${open ? " is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
      >
        <CurrentIcon className="h-5 w-5" />
        <span>{menuLabelFor(field)}</span>
        <ChevronDownIcon />
      </button>
      {open ? (
        <div className="gform-type-menu" role="listbox">
          {TYPE_MENU_GROUPS.map((group, groupIndex) => (
            <div key={group.items.map((item) => item.key).join("-")}>
              {groupIndex > 0 ? <div className="gform-type-sep" /> : null}
              {group.items.map((item) => {
                const Icon = typeIcon(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="option"
                    aria-selected={item.key === current}
                    className={`gform-type-item${item.key === current ? " is-active" : ""}`}
                    disabled={!item.available}
                    onClick={() => {
                      if (!item.available || !item.type) return;
                      onSelect(item.type);
                      onOpenChange(false);
                    }}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                    {!item.available ? <span className="gform-type-hint">Unavailable</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
