import { useCallback, useEffect, useState } from "react";
import {
  downloadFormCsv,
  getFormSubmission,
  listFormSubmissions,
  listForms,
  updateSubmissionStatus,
  type ClinicForm,
  type FormSubmission,
  type ReviewStatus,
} from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { DetailRow, Modal } from "../components/Modal";
import { FormsNav } from "../forms/FormsNav";
import { errorText, toastError, toastSuccess } from "../lib/toast";

const STATUSES: ReviewStatus[] = ["new", "reviewed", "completed"];

export function FormResponsesPage() {
  const [forms, setForms] = useState<ClinicForm[]>([]);
  const [items, setItems] = useState<FormSubmission[]>([]);
  const [selected, setSelected] = useState<FormSubmission | null>(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [formId, setFormId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listForms({ page: 1, limit: 100 })
      .then((result) => setForms(result.items))
      .catch(() => undefined);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listFormSubmissions({
        page,
        q: query.trim() || undefined,
        status: status || undefined,
        formId: formId || undefined,
        from: from || undefined,
        to: to || undefined,
      });
      setItems(result.items);
      setPages(result.pages);
      setTotal(result.total);
    } catch (err) {
      toastError(errorText(err, "Could not load responses."));
    } finally {
      setLoading(false);
    }
  }, [page, query, status, formId, from, to]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 250);
    return () => window.clearTimeout(timeout);
  }, [load]);

  async function open(id: string) {
    try {
      setSelected(await getFormSubmission(id));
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

  return (
    <div>
      <div className="mb-5">
        <FormsNav />
      </div>
      <div className="mb-4 grid gap-3 md:grid-cols-5">
        <input className="rounded-lg border bg-white px-3 py-2" placeholder="Search name, phone, email" value={query} onChange={(event) => { setPage(1); setQuery(event.target.value); }} />
        <select className="rounded-lg border bg-white px-3 py-2" value={formId} onChange={(event) => { setPage(1); setFormId(event.target.value); }}>
          <option value="">All forms</option>
          {forms.map((form) => (
            <option key={form.id} value={form.id}>{form.title}</option>
          ))}
        </select>
        <select className="rounded-lg border bg-white px-3 py-2" value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }}>
          <option value="">All statuses</option>
          {STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <input type="date" className="rounded-lg border bg-white px-3 py-2" value={from} onChange={(event) => { setPage(1); setFrom(event.target.value); }} />
        <input type="date" className="rounded-lg border bg-white px-3 py-2" value={to} onChange={(event) => { setPage(1); setTo(event.target.value); }} />
      </div>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-slate-500">{total} responses</span>
        <button
          type="button"
          className="rounded-lg bg-amber-800 px-3 py-1.5 text-white disabled:opacity-50"
          disabled={total === 0}
          onClick={() =>
            void downloadFormCsv({
              formId: formId || undefined,
              status: status || undefined,
              q: query.trim() || undefined,
              from: from || undefined,
              to: to || undefined,
            })
              .then(() => toastSuccess("Excel file downloaded."))
              .catch((err) => toastError(errorText(err, "Export failed.")))
          }
        >
          Export Excel
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Person</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Form</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-8 text-center text-slate-500" colSpan={6}>
                  Loading responses…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState title="No responses yet" description="No responses match these filters." />
                </td>
              </tr>
            ) : (
            items.map((item) => (
              <tr key={item.id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <p>{item.respondentName || "Unnamed"}</p>
                  <p className="text-xs text-slate-500">{item.respondentPhone || "No phone"}</p>
                </td>
                <td className="px-4 py-3">{item.respondentEmail || "—"}</td>
                <td className="px-4 py-3">{item.formTitle}</td>
                <td className="px-4 py-3">{new Date(item.submittedAt).toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 capitalize">{item.reviewStatus}</td>
                <td className="px-4 py-3">
                  <button type="button" className="text-amber-800" onClick={() => void open(item.id)}>View</button>
                </td>
              </tr>
            ))
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-3 text-sm">
        <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>Next</button>
      </div>
      {selected ? (
        <Modal
          title={selected.formTitle}
          subtitle={`Version ${selected.version ?? "—"} · ${new Date(selected.submittedAt).toLocaleString("en-IN")}`}
          onClose={() => setSelected(null)}
        >
          <dl>
            <DetailRow label="Name">{selected.respondentName || "No name mapped"}</DetailRow>
            <DetailRow label="Email">
              {selected.respondentEmail ? (
                <a className="text-amber-800" href={`mailto:${selected.respondentEmail}`}>
                  {selected.respondentEmail}
                </a>
              ) : (
                "—"
              )}
            </DetailRow>
            <DetailRow label="Phone">{selected.respondentPhone || "—"}</DetailRow>
            {selected.answers.map((answer) => (
              <DetailRow key={answer.fieldId} label={answer.label}>
                {Array.isArray(answer.value) ? answer.value.join(", ") : answer.value || "—"}
              </DetailRow>
            ))}
          </dl>
          <label className="mt-4 block text-sm font-medium text-slate-700">
            Review status
            <select
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-700"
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
        </Modal>
      ) : null}
    </div>
  );
}
