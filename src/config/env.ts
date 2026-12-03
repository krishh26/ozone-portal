export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";

function stripSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export function publicFormBaseUrl() {
  const configured = String(import.meta.env.VITE_PUBLIC_FORM_BASE_URL || "").trim();
  if (configured) return stripSlash(configured);
  if (typeof window !== "undefined" && window.location?.origin) {
    return stripSlash(window.location.origin);
  }
  return "";
}

export function publicFormUrl(publicId: string) {
  if (!publicId) return "";
  return `${publicFormBaseUrl()}/forms/public/${encodeURIComponent(publicId)}`;
}
