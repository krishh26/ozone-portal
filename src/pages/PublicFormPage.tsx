import { useMemo, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getPublicForm, submitPublicForm, type FormField, type PublicForm } from "../api/client";
import { RESPONDENT_EMAIL_FIELD_ID, trimEmail, validateRespondentEmail } from "../forms/email";
import { FormRenderer } from "../forms/FormRenderer";
import { newId, sectionRanges } from "../forms/fields";
import { RespondentEmailField } from "../forms/RespondentEmailField";
import "../forms/gform.css";
import { ApiError } from "../lib/api";

export function PublicFormPage() {
  const { publicId = "" } = useParams();
  const [form, setForm] = useState<PublicForm | null>(null);
  const [values, setValues] = useState<Record<string, string | string[]>>({});
  const [respondentEmail, setRespondentEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [clientSubmissionId] = useState(() => newId() + newId());

  useEffect(() => {
    setLoading(true);
    getPublicForm(publicId)
      .then(setForm)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 403) {
          setError("This form is closed and is no longer accepting responses.");
        } else if (err instanceof ApiError && err.status === 404) {
          setError("This form is not available. It may be unpublished, archived, or the link may be incorrect.");
        } else {
          setError(err instanceof ApiError ? err.message : "This form is not available.");
        }
      })
      .finally(() => setLoading(false));
  }, [publicId]);

  const ranges = useMemo(() => (form ? sectionRanges(form.fields) : []), [form]);
  const paged = ranges.length > 1;
  const currentRange = ranges[sectionIndex];
  const visibleFields: FormField[] = form
    ? paged && currentRange
      ? form.fields.slice(currentRange.start, currentRange.end)
      : form.fields
    : [];

  function validateSection(fields: FormField[], includeEmail: boolean) {
    const nextErrors: Record<string, string> = {};
    if (includeEmail) {
      const emailError = validateRespondentEmail(respondentEmail);
      if (emailError) nextErrors[RESPONDENT_EMAIL_FIELD_ID] = emailError;
    }
    for (const field of fields) {
      if (field.type === "heading" || field.type === "email" || !field.required) continue;
      const value = values[field.fieldId];
      const empty = Array.isArray(value) ? value.length === 0 : !String(value ?? "").trim();
      if (empty) nextErrors[field.fieldId] = "This question is required.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form || submitting) return;
    if (paged && sectionIndex < ranges.length - 1) {
      if (!validateSection(visibleFields, true)) return;
      setSectionIndex((index) => index + 1);
      return;
    }
    if (!validateSection(visibleFields, true)) return;
    const email = trimEmail(respondentEmail);
    setRespondentEmail(email);
    setSubmitting(true);
    setError("");
    setErrors({});
    try {
      const result = await submitPublicForm(publicId, {
        answers: form.fields
          .filter((field) => field.type !== "heading")
          .map((field) => ({
            fieldId: field.fieldId,
            value: field.type === "email" ? email : (values[field.fieldId] ?? ""),
          })),
        respondentEmail: email,
        consentAccepted: consent,
        clientSubmissionId,
        companyWebsite: "",
      });
      setDone(result.confirmationMessage || "Thank you. Your response has been recorded.");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.details) {
          setErrors(Object.fromEntries(err.details.map((item) => [item.fieldId, item.message])));
        }
      } else {
        setError("Could not submit the form.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const lastSection = !paged || sectionIndex === ranges.length - 1;
  const numbered = ranges.filter((range) => range.headingIndex != null);

  return (
    <main className="gform-public">
      <div className="gform-public-col">
        <article className="gform-public-title">
          <p className="gform-muted" style={{ letterSpacing: "0.16em", fontSize: 11, fontWeight: 600 }}>
            MADHURAM OZONE
          </p>
          {loading ? <p className="gform-muted" style={{ marginTop: 16 }}>Loading form…</p> : null}
          {error && !form ? <p style={{ marginTop: 16, color: "#d93025" }}>{error}</p> : null}
          {done ? (
            <div style={{ marginTop: 16 }}>
              <h1>Response recorded</h1>
              <p>{done}</p>
            </div>
          ) : null}
          {form && !done ? (
            <>
              <h1>{form.title}</h1>
              {form.description ? <p>{form.description}</p> : null}
              {paged && numbered.length ? (
                <p className="gform-muted" style={{ marginTop: 12 }}>
                  Section {Math.min(sectionIndex + 1, ranges.length)} of {ranges.length}
                </p>
              ) : null}
            </>
          ) : null}
        </article>

        {form && !done ? (
          <form onSubmit={onSubmit} noValidate>
            <RespondentEmailField
              value={respondentEmail}
              error={errors[RESPONDENT_EMAIL_FIELD_ID]}
              disabled={submitting}
              onChange={(value) => {
                setRespondentEmail(value);
                if (errors[RESPONDENT_EMAIL_FIELD_ID]) {
                  setErrors((current) => {
                    const next = { ...current };
                    delete next[RESPONDENT_EMAIL_FIELD_ID];
                    return next;
                  });
                }
              }}
            />
            <FormRenderer
              variant="public"
              fields={visibleFields.filter((field) => field.type !== "email")}
              allFields={form.fields}
              values={values}
              errors={errors}
              disabled={submitting}
              onChange={(fieldId, value) => setValues((current) => ({ ...current, [fieldId]: value }))}
            />
            {lastSection ? (
              <article className="gform-public-q">
                <label className="gform-check">
                  <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                  <span>{form.settings.consentText}</span>
                </label>
                <input className="hidden" tabIndex={-1} autoComplete="off" name="companyWebsite" />
                {error ? <p style={{ marginTop: 12, color: "#d93025", fontSize: 13 }}>{error}</p> : null}
              </article>
            ) : null}
            <div className="gform-nav-row" style={{ marginTop: 8 }}>
              {paged && sectionIndex > 0 ? (
                <button type="button" className="gform-text-btn" onClick={() => setSectionIndex((index) => index - 1)}>
                  Back
                </button>
              ) : (
                <span />
              )}
              <button type="submit" className="gform-primary" disabled={submitting}>
                {lastSection ? (submitting ? "Submitting…" : "Submit") : "Next"}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </main>
  );
}
