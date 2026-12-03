import { useState } from "react";
import type { FormField } from "../api/client";
import { AnswerPreview } from "./AnswerPreview";
import { QuestionTypeMenu } from "./QuestionTypeMenu";
import { DragDotsIcon, CopyIcon } from "./gformIcons";
import type { MenuType } from "./fields";

interface QuestionCardProps {
  field: FormField;
  index: number;
  selected: boolean;
  sectionLabel?: string;
  isSection: boolean;
  otherFields: FormField[];
  onSelect: () => void;
  onChange: (patch: Partial<FormField>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onType: (type: MenuType) => void;
  onDragStart: (index: number) => void;
  onDrop: (index: number) => void;
}

export function QuestionCard({
  field,
  index,
  selected,
  sectionLabel,
  isSection,
  otherFields,
  onSelect,
  onChange,
  onDuplicate,
  onDelete,
  onType,
  onDragStart,
  onDrop,
}: QuestionCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(Boolean(field.helpText));
  const [showLogic, setShowLogic] = useState(Boolean(field.showIf));

  return (
    <article
      className={`gform-card${selected ? " is-selected" : ""}${isSection ? " gform-card--section" : ""}`}
      onClick={onSelect}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        onDrop(index);
      }}
    >
      {sectionLabel ? <p className="gform-section-label">{sectionLabel}</p> : null}
      <div
        className="gform-handle"
        draggable
        title="Drag to reorder"
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", String(index));
          onDragStart(index);
        }}
      >
        <DragDotsIcon />
      </div>
      <div className="gform-card-body">
        {isSection ? (
          <>
            <input
              className="gform-underline-input gform-title-xl"
              style={{ fontSize: 24 }}
              value={field.label}
              placeholder="Untitled section"
              onChange={(event) => onChange({ label: event.target.value })}
            />
            <textarea
              className="gform-desc-input"
              rows={2}
              placeholder="Description (optional)"
              value={field.helpText}
              onChange={(event) => onChange({ helpText: event.target.value })}
            />
          </>
        ) : (
          <>
            <div className="gform-q-row">
              <input
                className="gform-underline-input"
                value={field.label}
                placeholder="Question"
                onChange={(event) => onChange({ label: event.target.value })}
              />
              {selected ? (
                <QuestionTypeMenu field={field} open={menuOpen} onOpenChange={setMenuOpen} onSelect={onType} />
              ) : (
                <div />
              )}
            </div>
            {selected && showHelp ? (
              <textarea
                className="gform-desc-input"
                rows={2}
                placeholder="Description"
                value={field.helpText}
                onChange={(event) => onChange({ helpText: event.target.value })}
              />
            ) : field.helpText && !selected ? (
              <p className="gform-muted" style={{ marginTop: 8 }}>
                {field.helpText}
              </p>
            ) : null}
            <AnswerPreview field={field} selected={selected} onChange={onChange} />
          </>
        )}

        {selected && !isSection ? (
          <div className="gform-help">
            {["short_text", "email", "phone"].includes(field.type) ? (
              <label className="gform-muted">
                Collect as
                <select
                  className="gform-select"
                  value={field.mapsTo || ""}
                  onChange={(event) => onChange({ mapsTo: event.target.value as FormField["mapsTo"] })}
                >
                  <option value="">Not an identifier</option>
                  <option value="name">Patient name</option>
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                </select>
              </label>
            ) : null}
            {showLogic ? (
              <>
                <label className="gform-muted">
                  Show only when
                  <select
                    className="gform-select"
                    value={field.showIf?.fieldId || ""}
                    onChange={(event) =>
                      onChange({
                        showIf: event.target.value
                          ? { fieldId: event.target.value, equals: field.showIf?.equals || "" }
                          : null,
                      })
                    }
                  >
                    <option value="">Always</option>
                    {otherFields.map((item) => (
                      <option key={item.fieldId} value={item.fieldId}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                {field.showIf ? (
                  <input
                    className="gform-field"
                    placeholder="Equals value or choice id"
                    value={field.showIf.equals}
                    onChange={(event) => onChange({ showIf: { ...field.showIf!, equals: event.target.value } })}
                  />
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}

        {selected ? (
          <div className="gform-card-footer">
            {!isSection ? (
              <button
                type="button"
                className="gform-text-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  setShowHelp(true);
                }}
              >
                Description
              </button>
            ) : null}
            {!isSection ? (
              <button
                type="button"
                className="gform-text-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  setShowLogic(true);
                }}
              >
                Show if
              </button>
            ) : null}
            <button
              type="button"
              className="gform-icon-tiny"
              title="Duplicate"
              aria-label="Duplicate"
              onClick={(event) => {
                event.stopPropagation();
                onDuplicate();
              }}
            >
              <CopyIcon />
            </button>
            <button
              type="button"
              className="gform-icon-tiny"
              title="Delete"
              aria-label="Delete"
              onClick={(event) => {
                event.stopPropagation();
                onDelete();
              }}
            >
              <TrashMark />
            </button>
            {!isSection ? (
              <label className="gform-switch">
                Required
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(event) => onChange({ required: event.target.checked })}
                />
                <span className="gform-switch-ui" />
              </label>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function TrashMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
    </svg>
  );
}
