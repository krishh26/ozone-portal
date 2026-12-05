import { useEffect, useMemo, useState } from "react";
import {
  downloadFormCsv,
  getFormSubmission,
  listFormSubmissions,
  updateSubmissionStatus,
  type FormField,
  type FormSubmission,
  type ReviewStatus,
} from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { errorText, toastError, toastSuccess } from "../lib/toast";

const STATUSES: ReviewStatus[] = ["new", "reviewed", "completed"];

interface FormResponsesPanelProps {
  formId?: string;
  submissionCount: number;
  fields?: FormField[];
  onTotalChange?: (total: number) => void;
}

export function FormResponsesPanel({ formId, submissionCount, fields = [], onTotalChange }: FormResponsesPanelProps) {
  const [view, setView] = useState<"summary" | "question" | "individual">("summary");
  const [items, setItems] = useState<FormSubmission[]>([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<FormSubmission | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(Boolean(formId));

  useEffect(() => {
    if (!formId) {
      setItems([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    listFormSubmissions({ formId, page: 1, limit: 100 })
      .then((result) => {
        setItems(result.items);
        setTotal(result.total);
        onTotalChange?.(result.total);
      })
      .catch((err) => toastError(errorText(err, "Could not load responses.")))
      .finally(() => setLoading(false));
  }, [formId]);

  const questions = useMemo(() => {
    const first = items[0];
    return first?.answers.filter((answer) => answer.type !== "heading") ?? [];
  }, [items]);

  async function open(id: string) {
    try {
      setSelected(await getFormSubmission(id));
      setView("individual");
    } catch (err) {
      toastError(errorText(err, "Could not open response."));
    }
  }

  async function changeStatus(reviewStatus: ReviewStatus) {
    if (!selected) return;
    try {
      const updated = await updateSubmissionStatus(selected.id, reviewStatus);
      setSelected(updated);
      setItems((current) => current.map((item) => (item.id === updated.id ? { ...item, reviewStatus } : item)));
      toastSuccess("Response status updated.");
    } catch (err) {
      toastError(errorText(err, "Could not update status."));
    }
  }

  const count = total || submissionCount;
  const activeQuestion = questions[questionIndex];

  return (
    <div className="gform-panel">
      <article className="gform-card">
        <div className="gform-card-body">
          <div className="gform-stat">
            <div>
              <h2>{count}</h2>
              <p className="gform-muted">{count === 1 ? "response" : "responses"}</p>
            </div>
            <button
              type="button"
              className="gform-primary"
              disabled={!formId || count === 0}
              onClick={() =>
                formId
                  ? void downloadFormCsv(formId)
                      .then(() => toastSuccess("Excel file downloaded."))
                      .catch((err) => toastError(errorText(err, "Export failed.")))
                  : undefined
              }
            >
              Export Excel
            </button>
          </div>
          <div className="gform-subtabs" style={{ marginTop: 16 }}>
            {(
              [
                ["summary", "Summary"],
                ["question", "Question"],
                ["individual", "Individual"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`gform-subtab${view === id ? " is-active" : ""}`}
                onClick={() => setView(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </article>

      {loading ? (
        <article className="gform-card">
          <p className="gform-empty">Loading responses…</p>
        </article>
      ) : null}

      {!loading && count === 0 ? (
        <article className="gform-card">
          <EmptyState title="No responses yet" description="Published forms collect answers here." />
        </article>
      ) : null}

      {!loading && count > 0 && view === "summary" ? (
        <article className="gform-card">
          <div className="gform-card-body">
            {questions.length === 0 ? (
              <p className="gform-muted">Open an individual response to inspect answers.</p>
            ) : (
              questions.map((question) => (
                <div key={question.fieldId} style={{ marginBottom: 20 }}>
                  <p style={{ fontWeight: 500 }}>{question.label}</p>
                  <SummaryForQuestion question={question} items={items} fields={fields} />
                </div>
              ))
            )}
          </div>
        </article>
      ) : null}

      {!loading && count > 0 && view === "question" ? (
        <article className="gform-card">
          <div className="gform-card-body">
            {questions.length === 0 ? (
              <p className="gform-muted">No question answers in the loaded responses.</p>
            ) : (
              <>
                <select
                  className="gform-select"
                  value={questionIndex}
                  onChange={(event) => setQuestionIndex(Number(event.target.value))}
                >
                  {questions.map((question, index) => (
                    <option key={question.fieldId} value={index}>
                      {question.label}
                    </option>
                  ))}
                </select>
                {activeQuestion ? <SummaryForQuestion question={activeQuestion} items={items} fields={fields} /> : null}
              </>
            )}
          </div>
        </article>
      ) : null}

      {!loading && count > 0 && view === "individual" ? (
        <article className="gform-card">
          <div className="gform-card-body">
            {items.map((item) => (
              <button key={item.id} type="button" className="gform-response-row" onClick={() => void open(item.id)}>
                <span>
                  <strong>{item.respondentName || "Unnamed"}</strong>
                  <span className="gform-muted" style={{ display: "block" }}>
                    {item.respondentEmail || item.respondentPhone || "No identifier"}
                  </span>
                </span>
                <span className="gform-muted">
                  {new Date(item.submittedAt).toLocaleString("en-IN")}
                  <span style={{ display: "block", textTransform: "capitalize" }}>{item.reviewStatus}</span>
                </span>
              </button>
            ))}
          </div>
        </article>
      ) : null}

      {selected ? (
        <article className="gform-card">
          <div className="gform-card-body">
            <div className="gform-stat">
              <div>
                <h2 style={{ fontSize: 20 }}>{selected.respondentName || "Unnamed"}</h2>
                <p className="gform-muted">
                  {selected.respondentEmail || "No email"}
                  {selected.respondentPhone ? ` · ${selected.respondentPhone}` : ""} ·{" "}
                  {new Date(selected.submittedAt).toLocaleString("en-IN")}
                </p>
              </div>
              <button type="button" className="gform-text-btn" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
            <dl style={{ marginTop: 16, display: "grid", gap: 12 }}>
              <div>
                <dt className="gform-muted">Email address</dt>
                <dd style={{ margin: "4px 0 0" }}>{selected.respondentEmail || "—"}</dd>
              </div>
              {selected.answers.map((answer) => (
                <div key={answer.fieldId}>
                  <dt className="gform-muted">{answer.label}</dt>
                  <dd style={{ margin: "4px 0 0" }}>
                    {formatAnswerValue(answer.value, fields.find((field) => field.fieldId === answer.fieldId))}
                  </dd>
                </div>
              ))}
            </dl>
            <label className="gform-muted" style={{ display: "grid", marginTop: 16, gap: 6 }}>
              Review status
              <select
                className="gform-select"
                value={selected.reviewStatus}
                onChange={(event) => void changeStatus(event.target.value as ReviewStatus)}
              >
                {STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </article>
      ) : null}
    </div>
  );
}

function formatAnswerValue(value: string | string[] | undefined, field?: FormField) {
  const parts = Array.isArray(value) ? value : [value ?? ""];
  return (
    parts
      .map((part) => {
        const raw = String(part || "");
        const option = field?.options?.find((item) => item.id === raw);
        return option?.label || raw || "—";
      })
      .join(", ") || "—"
  );
}

function SummaryForQuestion({
  question,
  items,
  fields,
}: {
  question: FormSubmission["answers"][number];
  items: FormSubmission[];
  fields: FormField[];
}) {
  const field = fields.find((item) => item.fieldId === question.fieldId);
  const values = items.map((item) => item.answers.find((answer) => answer.fieldId === question.fieldId)?.value);
  const counts = new Map<string, number>();
  for (const value of values) {
    const parts = Array.isArray(value) ? value : [value ?? ""];
    for (const part of parts) {
      const key = formatAnswerValue(part, field);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }
  const choiceLike = ["radio", "checkbox", "dropdown", "yes_no"].includes(question.type);
  if (!choiceLike) {
    return (
      <ul className="gform-muted" style={{ margin: "8px 0 0", paddingLeft: 18 }}>
        {values.slice(0, 12).map((value, index) => (
          <li key={index}>{formatAnswerValue(value, field)}</li>
        ))}
      </ul>
    );
  }
  return (
    <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
      {[...counts.entries()].map(([label, count]) => (
        <li key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 }}>
          <span>{label}</span>
          <span className="gform-muted">{count}</span>
        </li>
      ))}
    </ul>
  );
}
