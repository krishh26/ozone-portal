import type { ClinicForm, FormField } from "../api/client";
import { publicFormUrl } from "../config/env";

export type FormDraft = {
  title: string;
  description: string;
  fields: FormField[];
  settings: { confirmationMessage: string; consentText: string };
};

interface FormSettingsPanelProps {
  draft: FormDraft;
  form: ClinicForm | null;
  onChange: (patch: Partial<FormDraft> | { settings: FormDraft["settings"] }) => void;
  onAcceptingChange: (accepting: boolean) => void;
}

export function FormSettingsPanel({ draft, form, onChange, onAcceptingChange }: FormSettingsPanelProps) {
  const accepting = form?.status === "published";
  const publicUrl = form?.publicId ? publicFormUrl(form.publicId) : "";

  return (
    <div className="gform-panel gform-settings">
      <article className="gform-card gform-card--title">
        <div className="gform-card-body">
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 400 }}>Presentation</h2>
          <label style={{ marginTop: 16 }}>
            Form title
            <input
              className="gform-field"
              value={draft.title}
              onChange={(event) => onChange({ title: event.target.value })}
            />
          </label>
          <label>
            Description
            <textarea
              className="gform-field"
              rows={3}
              value={draft.description}
              onChange={(event) => onChange({ description: event.target.value })}
            />
          </label>
        </div>
      </article>

      <article className="gform-card">
        <div className="gform-card-body">
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 400 }}>Responses</h2>
          <label className="gform-check" style={{ marginTop: 16 }}>
            <input
              type="checkbox"
              checked={accepting}
              disabled={!form || form.status === "archived" || form.status === "draft"}
              onChange={(event) => onAcceptingChange(event.target.checked)}
            />
            <span>
              Accepting responses
              {form?.status === "draft" ? (
                <span className="gform-muted" style={{ display: "block" }}>
                  Publish the form to start collecting responses.
                </span>
              ) : null}
              {form?.status === "archived" ? (
                <span className="gform-muted" style={{ display: "block" }}>
                  Archived forms cannot collect responses.
                </span>
              ) : null}
            </span>
          </label>
          <label style={{ marginTop: 16 }}>
            Confirmation message
            <textarea
              className="gform-field"
              rows={3}
              value={draft.settings.confirmationMessage}
              onChange={(event) =>
                onChange({ settings: { ...draft.settings, confirmationMessage: event.target.value } })
              }
            />
          </label>
          <p className="gform-muted">Required questions must be answered before a patient can submit.</p>
          <div className="gform-email-setting">
            <h3>Email collection</h3>
            <p>
              Collect email addresses: <strong>Enabled</strong>
            </p>
            <p>
              Email address is required: <strong>Always enabled</strong>
            </p>
            <p className="gform-muted">
              Every respondent must provide an email address before they can submit. The email field appears
              automatically at the top of the public form and cannot be deleted, duplicated, reordered, or made
              optional.
            </p>
          </div>
        </div>
      </article>

      <article className="gform-card">
        <div className="gform-card-body">
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 400 }}>Access and privacy</h2>
          <p className="gform-muted" style={{ marginTop: 12 }}>
            Anyone with the public link can submit after the form is published. Responses are visible only to signed-in
            clinic staff.
          </p>
          {publicUrl ? (
            <p className="gform-muted" style={{ marginTop: 8, wordBreak: "break-all" }}>
              {publicUrl}
            </p>
          ) : (
            <p className="gform-muted" style={{ marginTop: 8 }}>
              A public link is created when you save this form.
            </p>
          )}
          <label style={{ marginTop: 16 }}>
            Consent and privacy notice
            <textarea
              className="gform-field"
              rows={4}
              value={draft.settings.consentText}
              onChange={(event) => onChange({ settings: { ...draft.settings, consentText: event.target.value } })}
            />
          </label>
        </div>
      </article>
    </div>
  );
}
