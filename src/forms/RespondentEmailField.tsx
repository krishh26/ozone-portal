interface RespondentEmailFieldProps {
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function RespondentEmailField({ value, error, disabled, onChange }: RespondentEmailFieldProps) {
  return (
    <article className="gform-public-q">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-800">
          Email address <span className="text-red-600">*</span>
        </span>
        <p className="mb-2 text-xs text-slate-500">Required for every response. We use this to contact you about this form.</p>
        <input
          className="gform-desc-input"
          type="email"
          inputMode="email"
          autoComplete="email"
          name="respondentEmail"
          disabled={disabled}
          placeholder="Your email address"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={(event) => onChange(event.target.value.trim())}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "respondent-email-error" : undefined}
        />
      </label>
      {error ? (
        <span id="respondent-email-error" className="mt-1 block text-xs text-red-600">
          {error}
        </span>
      ) : null}
    </article>
  );
}
