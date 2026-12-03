import type { FormField } from "../api/client";
import { fieldVisible, isLinearScale, scaleLabels } from "./fields";

interface FormRendererProps {
  fields: FormField[];
  allFields?: FormField[];
  values: Record<string, string | string[]>;
  errors?: Record<string, string>;
  disabled?: boolean;
  variant?: "default" | "public";
  onChange: (fieldId: string, value: string | string[]) => void;
}

const inputClass = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm";

export function FormRenderer({
  fields,
  allFields,
  values,
  errors = {},
  disabled,
  variant = "default",
  onChange,
}: FormRendererProps) {
  const visibilitySource = allFields ?? fields;
  const publicMode = variant === "public";

  return (
    <div className={publicMode ? "contents" : "space-y-4"}>
      {fields.map((field) => {
        if (!fieldVisible(field, values, visibilitySource)) return null;
        if (field.type === "heading") {
          const heading = (
            <div key={field.fieldId} className={publicMode ? undefined : "border-t border-amber-200 pt-4"}>
              <h3 className="text-lg font-semibold text-slate-900">{field.label}</h3>
              {field.helpText ? <p className="text-sm text-slate-500">{field.helpText}</p> : null}
            </div>
          );
          return publicMode ? (
            <div key={field.fieldId} className="gform-public-q">
              {heading}
            </div>
          ) : (
            heading
          );
        }

        const value = values[field.fieldId] ?? (field.type === "checkbox" ? [] : "");
        const body = (
          <label key={publicMode ? undefined : field.fieldId} className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">
              {field.label}
              {field.required ? <span className="text-red-600"> *</span> : null}
            </span>
            {field.helpText ? <span className="mb-2 block text-xs text-slate-500">{field.helpText}</span> : null}
            {field.type === "long_text" ? (
              <textarea
                className={publicMode ? "gform-desc-input" : inputClass}
                rows={4}
                disabled={disabled}
                placeholder={field.placeholder || (publicMode ? "Your answer" : undefined)}
                value={String(value)}
                onChange={(event) => onChange(field.fieldId, event.target.value)}
              />
            ) : null}
            {["short_text", "email", "phone"].includes(field.type) ? (
              <input
                className={publicMode ? "gform-desc-input" : inputClass}
                disabled={disabled}
                placeholder={field.placeholder || "Your answer"}
                type={field.type === "short_text" ? "text" : field.type === "phone" ? "tel" : field.type}
                value={String(value)}
                onChange={(event) => onChange(field.fieldId, event.target.value)}
              />
            ) : null}
            {field.type === "number" && isLinearScale(field) ? (
              <ScaleInput field={field} value={String(value)} disabled={disabled} onChange={onChange} />
            ) : null}
            {field.type === "number" && !isLinearScale(field) ? (
              <input
                className={publicMode ? "gform-desc-input" : inputClass}
                disabled={disabled}
                placeholder={field.placeholder || "Number"}
                type="number"
                value={String(value)}
                onChange={(event) => onChange(field.fieldId, event.target.value)}
              />
            ) : null}
            {field.type === "date" ? (
              <input
                className={publicMode ? "gform-select" : inputClass}
                disabled={disabled}
                type="date"
                value={String(value)}
                onChange={(event) => onChange(field.fieldId, event.target.value)}
              />
            ) : null}
            {field.type === "yes_no" ? (
              <span className="flex gap-4 text-sm">
                {["yes", "no"].map((option) => (
                  <label key={option} className="inline-flex items-center gap-2 capitalize">
                    <input
                      type="radio"
                      name={field.fieldId}
                      disabled={disabled}
                      checked={value === option}
                      onChange={() => onChange(field.fieldId, option)}
                    />
                    {option}
                  </label>
                ))}
              </span>
            ) : null}
            {field.type === "radio" || field.type === "dropdown" ? (
              field.type === "dropdown" ? (
                <select
                  className={publicMode ? "gform-select" : inputClass}
                  disabled={disabled}
                  value={String(value)}
                  onChange={(event) => onChange(field.fieldId, event.target.value)}
                >
                  <option value="">Select</option>
                  {field.options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="block space-y-2 text-sm">
                  {field.options.map((option) => (
                    <label key={option.id} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={field.fieldId}
                        disabled={disabled}
                        checked={value === option.id}
                        onChange={() => onChange(field.fieldId, option.id)}
                      />
                      {option.label}
                    </label>
                  ))}
                </span>
              )
            ) : null}
            {field.type === "checkbox" ? (
              <span className="block space-y-2 text-sm">
                {field.options.map((option) => {
                  const selected = Array.isArray(value) ? value : [];
                  return (
                    <label key={option.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={selected.includes(option.id)}
                        onChange={(event) => {
                          const next = event.target.checked
                            ? [...selected, option.id]
                            : selected.filter((id) => id !== option.id);
                          onChange(field.fieldId, next);
                        }}
                      />
                      {option.label}
                    </label>
                  );
                })}
              </span>
            ) : null}
            {errors[field.fieldId] ? (
              <span className="mt-1 block text-xs text-red-600">{errors[field.fieldId]}</span>
            ) : null}
          </label>
        );

        return publicMode ? (
          <div key={field.fieldId} className="gform-public-q">
            {body}
          </div>
        ) : (
          body
        );
      })}
    </div>
  );
}

function ScaleInput({
  field,
  value,
  disabled,
  onChange,
}: {
  field: FormField;
  value: string;
  disabled?: boolean;
  onChange: (fieldId: string, value: string | string[]) => void;
}) {
  const min = field.validation.min ?? 1;
  const max = field.validation.max ?? 5;
  const labels = scaleLabels(field);
  const values = Array.from({ length: max - min + 1 }, (_, index) => min + index);
  return (
    <div className="gform-scale">
      {labels.minLabel ? <span className="gform-muted">{labels.minLabel}</span> : null}
      {values.map((item) => (
        <label key={item} className="gform-scale-col">
          <span>{item}</span>
          <input
            type="radio"
            name={field.fieldId}
            disabled={disabled}
            checked={value === String(item)}
            onChange={() => onChange(field.fieldId, String(item))}
          />
        </label>
      ))}
      {labels.maxLabel ? <span className="gform-muted">{labels.maxLabel}</span> : null}
    </div>
  );
}
