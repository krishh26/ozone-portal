import { useEffect, useMemo, useRef, useState } from "react";
import { renderSVG } from "uqr";
import type { ClinicForm } from "../api/client";
import { Modal } from "../components/Modal";
import { publicFormUrl } from "../config/env";
import { toastError, toastSuccess } from "../lib/toast";

function qrSvg(text: string) {
  return renderSVG(text, { ecc: "M", border: 1, pixelSize: 6 });
}

function statusLabel(status?: ClinicForm["status"]) {
  if (status === "published") return "Published — accepting responses";
  if (status === "closed") return "Closed — not accepting responses";
  if (status === "archived") return "Archived";
  return "Draft — not available to patients yet";
}

async function copyText(text: string, input?: HTMLInputElement | null) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (!input) return false;
    input.focus();
    input.select();
    return document.execCommand("copy");
  }
}

function downloadSvg(svg: string, filename: string) {
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(href);
}

interface ShareFormDialogProps {
  open: boolean;
  form: ClinicForm | null;
  title: string;
  publishing?: boolean;
  onClose: () => void;
  onPublish: () => Promise<void>;
}

export function ShareFormDialog({
  open,
  form,
  title,
  publishing,
  onClose,
  onPublish,
}: ShareFormDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState("");
  const url = form?.publicId ? publicFormUrl(form.publicId) : "";
  const published = form?.status === "published";
  const svg = useMemo(() => (url ? qrSvg(url) : ""), [url]);
  const displayTitle = title.trim() || form?.title || "Untitled form";

  useEffect(() => {
    if (open) setCopied("");
  }, [open]);

  if (!open) return null;

  const whatsappHref = url
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hello! Please complete our ${displayTitle} using the link below:\n\n${url}\n\nThank you,\nMadhuram Ozone Clinic`,
      )}`
    : "";

  return (
    <Modal
      title="Share form"
      subtitle={displayTitle}
      onClose={onClose}
      closeDisabled={publishing}
    >
      <p
        className={`mb-4 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
          published ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"
        }`}
      >
        {statusLabel(form?.status)}
      </p>

      {!published ? (
        <div className="mb-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <p>
            Patients cannot open this form until it is published. Publish it to activate the public link, QR code, and
            WhatsApp share.
          </p>
          {form?.status !== "archived" ? (
            <button
              type="button"
              className="mt-3 rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900 disabled:opacity-60"
              disabled={publishing}
              onClick={() => void onPublish()}
            >
              {publishing ? "Publishing…" : "Publish"}
            </button>
          ) : null}
        </div>
      ) : null}

      {url ? (
        <>
          <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-slate-400">
            Public form link
            <input
              ref={inputRef}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none"
              readOnly
              value={url}
            />
          </label>
          {copied ? <p className="mt-2 text-sm text-emerald-800">{copied}</p> : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900"
              onClick={async () => {
                const ok = await copyText(url, inputRef.current);
                if (ok) {
                  setCopied("Link copied successfully.");
                  toastSuccess("Link copied.");
                } else {
                  setCopied("Copy failed. Select the link above and copy it manually.");
                  toastError("Copy failed. Select the link and copy it manually.");
                }
              }}
            >
              Copy link
            </button>
            <a
              className={`inline-flex items-center rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 ${
                published ? "hover:bg-slate-50" : "pointer-events-none opacity-45"
              }`}
              href={published ? url : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!published}
              onClick={(event) => {
                if (!published) event.preventDefault();
              }}
            >
              Open form
            </a>
            <a
              className={`inline-flex items-center rounded-lg bg-[#128c7e] px-4 py-2 text-sm font-medium text-white ${
                published ? "hover:bg-[#0e7368]" : "pointer-events-none opacity-45"
              }`}
              href={published ? whatsappHref : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!published}
              onClick={(event) => {
                if (!published) event.preventDefault();
              }}
            >
              WhatsApp
            </a>
          </div>

          <div className="mt-5 flex items-center gap-4 border-t border-slate-100 pt-4">
            <div
              className="grid h-32 w-32 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-100"
              aria-label="Form QR code"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
            <div>
              <p className="text-sm text-slate-500">Scan this code on a phone to open the patient form.</p>
              <button
                type="button"
                className="mt-2 text-sm font-medium text-amber-800 hover:text-amber-900"
                onClick={() => downloadSvg(svg, `${form?.publicId || "form"}-qr.svg`)}
              >
                Download QR code
              </button>
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-slate-500">Save the form to create a public link.</p>
      )}
    </Modal>
  );
}
