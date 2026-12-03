import type { ReactNode } from "react";

type IconProps = { className?: string };

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function FormLogoIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" d="M7 2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" opacity="0.18" />
      <path d="M14 2v5h5" {...stroke} />
      <path d="M8 12h8M8 16h6" {...stroke} />
    </svg>
  );
}

export function DragDotsIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {[6, 12, 18].flatMap((x) =>
        [9, 15].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="currentColor" />),
      )}
    </svg>
  );
}

export function UndoIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <path d="M9 8H5V4" />
      <path d="M5 8a9 9 0 1 1-1 5" />
    </svg>
  );
}

export function RedoIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <path d="M15 8h4V4" />
      <path d="M19 8a9 9 0 1 0 1 5" />
    </svg>
  );
}

export function LinkIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <path d="M10 13a5 5 0 0 0 7.07 0l1.41-1.41a5 5 0 0 0-7.07-7.07L10 5.93" />
      <path d="M14 11a5 5 0 0 0-7.07 0L5.52 12.4a5 5 0 0 0 7.07 7.07L14 18.07" />
    </svg>
  );
}

export function SettingsGearIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.2 6.2l1.4 1.4M16.4 16.4l1.4 1.4M17.8 6.2l-1.4 1.4M7.6 16.4l-1.4 1.4" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function CopyIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  );
}

export function AddQuestionIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <rect x="5" y="5" width="14" height="14" rx="2" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

export function ImportIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <path d="M12 4v10" />
      <path d="M8 10l4 4 4-4" />
      <path d="M5 18h14" />
    </svg>
  );
}

export function TitleBlockIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <path d="M5 7h14M8 7v10M16 7v10" />
    </svg>
  );
}

export function ImageIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <circle cx="9" cy="10" r="1.4" />
      <path d="M6 16l4-4 3 3 2-2 3 3" />
    </svg>
  );
}

export function VideoIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <rect x="4" y="7" width="12" height="10" rx="2" />
      <path d="M16 10l5-2v8l-5-2Z" />
    </svg>
  );
}

export function SectionIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <path d="M5 7h14M5 12h14M5 17h9" />
    </svg>
  );
}

function TypeFrame({ children, className }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className={className ?? "h-5 w-5"} aria-hidden="true">
      {children}
    </svg>
  );
}

export function TypeShortIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <path d="M5 12h10" {...stroke} />
      <path d="M5 15h6" {...stroke} />
    </TypeFrame>
  );
}

export function TypeParagraphIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <path d="M5 8h14M5 12h14M5 16h9" {...stroke} />
    </TypeFrame>
  );
}

export function TypeRadioIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <circle cx="7" cy="8" r="2.2" {...stroke} />
      <circle cx="7" cy="16" r="2.2" {...stroke} />
      <path d="M12 8h7M12 16h7" {...stroke} />
    </TypeFrame>
  );
}

export function TypeCheckIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <rect x="5" y="6" width="4" height="4" rx="0.6" {...stroke} />
      <rect x="5" y="14" width="4" height="4" rx="0.6" {...stroke} />
      <path d="M12 8h7M12 16h7" {...stroke} />
    </TypeFrame>
  );
}

export function TypeDropdownIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <rect x="4" y="7" width="16" height="10" rx="2" {...stroke} />
      <path d="M9 12h6M12 9v6" {...stroke} />
    </TypeFrame>
  );
}

export function TypeFileIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <path d="M12 5v9" {...stroke} />
      <path d="M8 9l4-4 4 4" {...stroke} />
      <path d="M6 18h12" {...stroke} />
    </TypeFrame>
  );
}

export function TypeScaleIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <circle cx="5" cy="12" r="1.4" fill="currentColor" />
      <circle cx="10" cy="12" r="1.4" fill="currentColor" />
      <circle cx="15" cy="12" r="1.4" fill="currentColor" />
      <circle cx="20" cy="12" r="1.4" fill="currentColor" />
    </TypeFrame>
  );
}

export function TypeStarIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <path d="M12 4l1.8 4.6H19l-3.9 2.9 1.5 4.7L12 13.8 7.4 16.2 8.9 11.5 5 8.6h5.2Z" {...stroke} />
    </TypeFrame>
  );
}

export function TypeGridIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <rect x="4" y="5" width="16" height="14" rx="1.5" {...stroke} />
      <path d="M4 10h16M4 15h16M10 5v14M16 5v14" {...stroke} />
    </TypeFrame>
  );
}

export function TypeDateIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <rect x="4" y="6" width="16" height="14" rx="2" {...stroke} />
      <path d="M8 4v4M16 4v4M4 11h16" {...stroke} />
    </TypeFrame>
  );
}

export function TypeTimeIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <circle cx="12" cy="12" r="8" {...stroke} />
      <path d="M12 8v5l3 2" {...stroke} />
    </TypeFrame>
  );
}

export function TypeEmailIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <rect x="4" y="7" width="16" height="10" rx="2" {...stroke} />
      <path d="M4 8l8 6 8-6" {...stroke} />
    </TypeFrame>
  );
}

export function TypePhoneIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <rect x="8" y="3" width="8" height="18" rx="2" {...stroke} />
      <path d="M11 18h2" {...stroke} />
    </TypeFrame>
  );
}

export function TypeNumberIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <path d="M7 8h3M8.5 8v8M15 8l3 8M18 8l-3 8M14.5 13h5" {...stroke} />
    </TypeFrame>
  );
}

export function TypeYesNoIcon({ className }: IconProps) {
  return (
    <TypeFrame className={className}>
      <rect x="3" y="9" width="18" height="6" rx="3" {...stroke} />
      <circle cx="15" cy="12" r="2.4" fill="currentColor" />
    </TypeFrame>
  );
}

export function typeIcon(key: string) {
  switch (key) {
    case "short_text":
      return TypeShortIcon;
    case "long_text":
      return TypeParagraphIcon;
    case "radio":
      return TypeRadioIcon;
    case "checkbox":
      return TypeCheckIcon;
    case "dropdown":
      return TypeDropdownIcon;
    case "file":
      return TypeFileIcon;
    case "linear_scale":
      return TypeScaleIcon;
    case "rating":
      return TypeStarIcon;
    case "mc_grid":
    case "cb_grid":
      return TypeGridIcon;
    case "date":
      return TypeDateIcon;
    case "time":
      return TypeTimeIcon;
    case "email":
      return TypeEmailIcon;
    case "phone":
      return TypePhoneIcon;
    case "number":
      return TypeNumberIcon;
    case "yes_no":
      return TypeYesNoIcon;
    default:
      return TypeShortIcon;
  }
}
