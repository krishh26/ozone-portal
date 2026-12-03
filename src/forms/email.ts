export const RESPONDENT_EMAIL_FIELD_ID = "__respondentEmail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function trimEmail(value: string) {
  return value.trim();
}

export function validateRespondentEmail(value: string) {
  const email = trimEmail(value);
  if (!email) return "Email address is required.";
  if (!EMAIL_RE.test(email)) return "Enter a valid email address.";
  return "";
}
