import type { FormField, QuestionType } from "../api/client";

export const QUESTION_TYPES: { type: QuestionType; label: string }[] = [
  { type: "short_text", label: "Short text" },
  { type: "long_text", label: "Paragraph" },
  { type: "number", label: "Number" },
  { type: "email", label: "Email" },
  { type: "phone", label: "Phone" },
  { type: "date", label: "Date" },
  { type: "radio", label: "Single choice" },
  { type: "checkbox", label: "Checkboxes" },
  { type: "dropdown", label: "Dropdown" },
  { type: "yes_no", label: "Yes / No" },
  { type: "heading", label: "Section heading" },
];

export type MenuType = QuestionType | "linear_scale";

export type TypeMenuItem = {
  key: string;
  label: string;
  available: boolean;
  type?: MenuType;
};

export const TYPE_MENU_GROUPS: { items: TypeMenuItem[] }[] = [
  {
    items: [
      { key: "short_text", type: "short_text", label: "Short answer", available: true },
      { key: "long_text", type: "long_text", label: "Paragraph", available: true },
    ],
  },
  {
    items: [
      { key: "radio", type: "radio", label: "Multiple choice", available: true },
      { key: "checkbox", type: "checkbox", label: "Checkboxes", available: true },
      { key: "dropdown", type: "dropdown", label: "Dropdown", available: true },
    ],
  },
  {
    items: [{ key: "file", label: "File upload", available: false }],
  },
  {
    items: [
      { key: "linear_scale", type: "linear_scale", label: "Linear scale", available: true },
      { key: "rating", label: "Rating", available: false },
      { key: "mc_grid", label: "Multiple-choice grid", available: false },
      { key: "cb_grid", label: "Checkbox grid", available: false },
    ],
  },
  {
    items: [
      { key: "date", type: "date", label: "Date", available: true },
      { key: "time", label: "Time", available: false },
    ],
  },
  {
    items: [
      { key: "email", type: "email", label: "Email", available: true },
      { key: "phone", type: "phone", label: "Phone", available: true },
      { key: "number", type: "number", label: "Number", available: true },
      { key: "yes_no", type: "yes_no", label: "Yes / No", available: true },
    ],
  },
];

const CHOICE = new Set<QuestionType>(["radio", "checkbox", "dropdown"]);

export function isChoice(type: QuestionType) {
  return CHOICE.has(type);
}

export function newId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function optionId() {
  return newId().slice(0, 8);
}

export function isLinearScale(field: FormField) {
  if (field.type !== "number") return false;
  const min = field.validation.min;
  const max = field.validation.max;
  return min != null && max != null && max > min && max - min <= 10;
}

export function menuKeyFor(field: FormField) {
  if (isLinearScale(field)) return "linear_scale";
  return field.type;
}

export function menuLabelFor(field: FormField) {
  const key = menuKeyFor(field);
  for (const group of TYPE_MENU_GROUPS) {
    const match = group.items.find((item) => item.key === key);
    if (match) return match.label;
  }
  return QUESTION_TYPES.find((item) => item.type === field.type)?.label ?? field.type;
}

export function scaleLabels(field: FormField) {
  const [minLabel = "", maxLabel = ""] = (field.placeholder || "").split("|||");
  return { minLabel, maxLabel };
}

export function setScaleLabels(field: FormField, minLabel: string, maxLabel: string): FormField {
  return { ...field, placeholder: `${minLabel}|||${maxLabel}` };
}

export function blankField(type: QuestionType): FormField {
  return {
    fieldId: newId(),
    type,
    label: type === "heading" ? "Untitled section" : "Untitled question",
    helpText: "",
    placeholder: "",
    required: false,
    options: isChoice(type)
      ? [
          { id: optionId(), label: "Option 1" },
          { id: optionId(), label: "Option 2" },
        ]
      : [],
    validation: { min: null, max: null, minLength: null, maxLength: null },
    showIf: null,
    mapsTo: "",
  };
}

export function linearScaleField(from?: FormField): FormField {
  const base = from ?? blankField("number");
  return {
    ...base,
    type: "number",
    options: [],
    mapsTo: "",
    placeholder: from && from.placeholder.includes("|||") ? from.placeholder : "|||",
    validation: {
      min: from?.validation.min ?? 1,
      max: from?.validation.max ?? 5,
      minLength: null,
      maxLength: null,
    },
  };
}

export function applyQuestionType(field: FormField, type: MenuType): FormField {
  if (type === "linear_scale") return linearScaleField(field);
  const fallback = blankField(type);
  return {
    ...field,
    type,
    required: type === "heading" ? false : field.required,
    options: isChoice(type) ? (field.options.length ? field.options : fallback.options) : [],
    validation: { min: null, max: null, minLength: null, maxLength: null },
    placeholder: type === field.type && !isLinearScale(field) ? field.placeholder : "",
    mapsTo: ["short_text", "email", "phone"].includes(type) ? field.mapsTo : "",
    label:
      type === "heading" && field.type !== "heading"
        ? field.label || "Untitled section"
        : type !== "heading" && field.type === "heading"
          ? field.label || "Untitled question"
          : field.label,
  };
}

export function duplicateField(field: FormField): FormField {
  return {
    ...field,
    fieldId: newId(),
    options: field.options.map((option) => ({ ...option, id: optionId() })),
  };
}

export type SectionRange = {
  start: number;
  end: number;
  headingIndex: number | null;
};

export function sectionRanges(fields: FormField[]): SectionRange[] {
  const headingIdxs = fields
    .map((field, index) => (field.type === "heading" ? index : -1))
    .filter((index) => index >= 0);
  if (headingIdxs.length === 0) {
    return fields.length ? [{ start: 0, end: fields.length, headingIndex: null }] : [];
  }
  const ranges: SectionRange[] = [];
  if (headingIdxs[0] > 0) {
    ranges.push({ start: 0, end: headingIdxs[0], headingIndex: null });
  }
  headingIdxs.forEach((headingIndex, index) => {
    ranges.push({
      start: headingIndex,
      end: headingIdxs[index + 1] ?? fields.length,
      headingIndex,
    });
  });
  return ranges;
}

export function moveRange(fields: FormField[], from: number, to: number) {
  if (from === to || from < 0 || to < 0 || from >= fields.length || to >= fields.length) return fields;
  const next = [...fields];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function moveSection(fields: FormField[], sectionIndex: number, direction: -1 | 1) {
  const ranges = sectionRanges(fields);
  const current = ranges[sectionIndex];
  const target = ranges[sectionIndex + direction];
  if (!current || !target) return fields;
  const first = direction === -1 ? target : current;
  const second = direction === -1 ? current : target;
  return [
    ...fields.slice(0, first.start),
    ...fields.slice(second.start, second.end),
    ...fields.slice(first.start, first.end),
    ...fields.slice(second.end),
  ];
}

export function duplicateSection(fields: FormField[], sectionIndex: number) {
  const ranges = sectionRanges(fields);
  const current = ranges[sectionIndex];
  if (!current) return fields;
  const copies = fields.slice(current.start, current.end).map(duplicateField);
  return [...fields.slice(0, current.end), ...copies, ...fields.slice(current.end)];
}

export function deleteSection(fields: FormField[], sectionIndex: number) {
  const ranges = sectionRanges(fields);
  const current = ranges[sectionIndex];
  if (!current) return fields;
  return [...fields.slice(0, current.start), ...fields.slice(current.end)];
}

export function fieldVisible(
  field: FormField,
  values: Record<string, string | string[]>,
  fields: FormField[],
): boolean {
  if (!field.showIf?.fieldId) return true;
  const parent = fields.find((item) => item.fieldId === field.showIf?.fieldId);
  if (!parent || !fieldVisible(parent, values, fields)) return false;
  const value = values[parent.fieldId];
  if (Array.isArray(value)) return value.includes(field.showIf.equals);
  return String(value ?? "") === field.showIf.equals;
}
