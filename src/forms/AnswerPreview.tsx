import type { FormField } from "../api/client";
import { isChoice, isLinearScale, optionId, scaleLabels, setScaleLabels } from "./fields";

interface AnswerPreviewProps {
  field: FormField;
  selected: boolean;
  onChange: (patch: Partial<FormField>) => void;
}

export function AnswerPreview({ field, selected, onChange }: AnswerPreviewProps) {
  if (field.type === "heading") return null;

  if (field.type === "long_text") {
    return (
      <div className="gform-preview">
        <div className="gform-dotted is-wide">{field.placeholder || "Long-answer text"}</div>
      </div>
    );
  }

  if (["short_text", "email", "phone"].includes(field.type)) {
    const hint =
      field.type === "email" ? "Email" : field.type === "phone" ? "Phone number" : field.placeholder || "Short-answer text";
    return (
      <div className="gform-preview">
        <div className="gform-dotted">{hint}</div>
      </div>
    );
  }

  if (field.type === "number" && !isLinearScale(field)) {
    return (
      <div className="gform-preview">
        <div className="gform-dotted">{field.placeholder || "Number"}</div>
      </div>
    );
  }

  if (field.type === "date") {
    return (
      <div className="gform-preview">
        <input className="gform-select" type="date" disabled tabIndex={-1} />
      </div>
    );
  }

  if (field.type === "yes_no") {
    return (
      <div className="gform-preview">
        {["Yes", "No"].map((label) => (
          <div key={label} className="gform-choice-row">
            <span className="gform-choice-mark is-radio" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (field.type === "dropdown") {
    return (
      <div className="gform-preview">
        <select className="gform-select" disabled defaultValue="">
          <option value="">Choose</option>
          {field.options.map((option) => (
            <option key={option.id}>{option.label}</option>
          ))}
        </select>
        {selected ? <OptionEditor field={field} onChange={onChange} /> : null}
      </div>
    );
  }

  if (isLinearScale(field)) {
    const min = field.validation.min ?? 1;
    const max = field.validation.max ?? 5;
    const labels = scaleLabels(field);
    const values = Array.from({ length: max - min + 1 }, (_, index) => min + index);
    return (
      <div className="gform-preview">
        {selected ? (
          <div className="gform-scale-config">
            <label>
              From{" "}
              <select
                className="gform-select"
                value={min}
                onChange={(event) =>
                  onChange({
                    validation: { ...field.validation, min: Number(event.target.value) },
                  })
                }
              >
                {[0, 1].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label>
              To{" "}
              <select
                className="gform-select"
                value={max}
                onChange={(event) =>
                  onChange({
                    validation: { ...field.validation, max: Number(event.target.value) },
                  })
                }
              >
                {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}
        <div className="gform-scale">
          <input
            className="gform-option-input"
            style={{ maxWidth: 120 }}
            placeholder="Label (optional)"
            value={labels.minLabel}
            disabled={!selected}
            onChange={(event) => onChange(setScaleLabels(field, event.target.value, labels.maxLabel))}
          />
          {values.map((value) => (
            <div key={value} className="gform-scale-col">
              <span>{value}</span>
              <span className="gform-scale-dot" />
            </div>
          ))}
          <input
            className="gform-option-input"
            style={{ maxWidth: 120 }}
            placeholder="Label (optional)"
            value={labels.maxLabel}
            disabled={!selected}
            onChange={(event) => onChange(setScaleLabels(field, labels.minLabel, event.target.value))}
          />
        </div>
      </div>
    );
  }

  if (isChoice(field.type)) {
    return (
      <div className="gform-preview">
        {field.options.map((option, optionIndex) => (
          <div key={option.id} className="gform-choice-row">
            <span className={`gform-choice-mark ${field.type === "checkbox" ? "is-check" : "is-radio"}`} />
            <input
              className="gform-option-input"
              value={option.label}
              readOnly={!selected}
              onChange={(event) => {
                const options = field.options.map((item, index) =>
                  index === optionIndex ? { ...item, label: event.target.value } : item,
                );
                onChange({ options });
              }}
            />
            {selected && field.options.length > 1 ? (
              <button
                type="button"
                className="gform-icon-tiny"
                aria-label="Remove option"
                onClick={() => onChange({ options: field.options.filter((_, index) => index !== optionIndex) })}
              >
                ×
              </button>
            ) : null}
          </div>
        ))}
        {selected ? <OptionEditor field={field} onChange={onChange} /> : null}
      </div>
    );
  }

  return null;
}

function OptionEditor({ field, onChange }: { field: FormField; onChange: (patch: Partial<FormField>) => void }) {
  return (
    <div className="gform-choice-row">
      <span className={`gform-choice-mark ${field.type === "checkbox" ? "is-check" : "is-radio"}`} />
      <button
        type="button"
        className="gform-ghost-btn"
        onClick={() =>
          onChange({
            options: [...field.options, { id: optionId(), label: `Option ${field.options.length + 1}` }],
          })
        }
      >
        Add option
      </button>
    </div>
  );
}
