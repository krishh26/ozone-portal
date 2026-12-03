import { useEffect, useId, useMemo, useRef, useState } from "react";
import { renderSVG } from "uqr";
import type { ClinicForm } from "../api/client";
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
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState("");
  const url = form?.publicId ? publicFormUrl(form.publicId) : "";
  const published = form?.status === "published";
  const svg = useMemo(() => (url ? qrSvg(url) : ""), [url]);
  const displayTitle = title.trim() || form?.title || "Untitled form";

  useEffect(() => {
    if (!open) return;
    setCopied("");
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const whatsappHref = url
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hello! Please complete our ${displayTitle} using the link below:\n\n${url}\n\nThank you,\nMadhuram Ozone Clinic`,
      )}`
    : "";

  return (
    <div
      className="gform-share-overlay"
      onClick={onClose}
    >
      <div
        className="gform-share-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="gform-share-head">
          <div>
            <h2 id={titleId}>Share form</h2>
            <p className="gform-muted">{displayTitle}</p>
          </div>
          <button type="button" className="gform-icon-btn" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <p className={`gform-share-status${published ? " is-live" : ""}`}>{statusLabel(form?.status)}</p>

        {!published ? (
          <div className="gform-share-draft">
            <p>
              Patients cannot open this form until it is published. Publish it to activate the public link, QR code, and
              WhatsApp share.
            </p>
            {form?.status !== "archived" ? (
              <button type="button" className="gform-primary" disabled={publishing} onClick={() => void onPublish()}>
                {publishing ? "Publishing…" : "Publish"}
              </button>
            ) : null}
          </div>
        ) : null}

        {url ? (
          <>
            <label className="gform-muted">
              Public form link
              <input ref={inputRef} className="gform-field" readOnly value={url} />
            </label>
            {copied ? <p className="gform-share-copied">{copied}</p> : null}

            <div className="gform-share-actions">
              <button
                type="button"
                className="gform-primary"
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
                className={`gform-share-secondary${published ? "" : " is-disabled"}`}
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
                className={`gform-share-whatsapp${published ? "" : " is-disabled"}`}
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

            <div className="gform-share-qr">
              <div
                className="gform-share-qr-image"
                aria-label="Form QR code"
                dangerouslySetInnerHTML={{ __html: svg }}
              />
              <div>
                <p className="gform-muted">Scan this code on a phone to open the patient form.</p>
                <button
                  type="button"
                  className="gform-text-btn"
                  onClick={() => downloadSvg(svg, `${form?.publicId || "form"}-qr.svg`)}
                >
                  Download QR code
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="gform-muted">Save the form to create a public link.</p>
        )}
      </div>
    </div>
  );
}
