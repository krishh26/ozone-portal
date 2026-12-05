import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteForm, formAction, listForms, type ClinicForm, type FormStatus } from "../api/client";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { IconButton } from "../components/IconButton";
import { CopyIcon, PencilIcon, PlusIcon, ShareIcon, StopCircleIcon, TrashIcon } from "../components/icons";
import { FormsNav } from "../forms/FormsNav";
import { ShareFormDialog } from "../forms/ShareLink";
import "../forms/gform.css";
import { errorText, toastError, toastSuccess } from "../lib/toast";

function unwrapForm(result: ClinicForm | { form: ClinicForm }, fallback: ClinicForm) {
  if ("form" in result && result.form) return result.form;
  if ("id" in result) return result;
  return fallback;
}

const STATUSES: FormStatus[] = ["draft", "published", "closed", "archived"];

export function FormsListPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<ClinicForm[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<ClinicForm | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [shareForm, setShareForm] = useState<ClinicForm | null>(null);
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listForms({ page, q: query.trim() || undefined, status: status || undefined });
      setItems(result.items);
      setPages(result.pages);
      setTotal(result.total);
    } catch (err) {
      toastError(errorText(err, "Could not load forms."));
    } finally {
      setLoading(false);
    }
  }, [page, query, status]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 250);
    return () => window.clearTimeout(timeout);
  }, [load]);

  async function run(id: string, action: "duplicate" | "archive" | "close") {
    try {
      const result = await formAction(id, action);
      if (action === "duplicate" && result && "id" in result) {
        toastSuccess("Form duplicated.");
        navigate(`/forms/${result.id}/edit`);
        return;
      }
      toastSuccess(action === "close" ? "Form closed." : "Form updated.");
      await load();
    } catch (err) {
      toastError(errorText(err, "Action failed."));
    }
  }

  async function publishShareTarget() {
    if (!shareForm) return;
    setPublishing(true);
    try {
      const result = await formAction(shareForm.id, "publish");
      const updated = unwrapForm(result, shareForm);
      setShareForm(updated);
      setItems((current) => current.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
      toastSuccess("Form published.");
    } catch (err) {
      toastError(errorText(err, "Could not publish."));
    } finally {
      setPublishing(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteForm(pendingDelete.id);
      setItems((current) => current.filter((item) => item.id !== pendingDelete.id));
      setTotal((current) => Math.max(0, current - 1));
      setPendingDelete(null);
      toastSuccess("Form deleted.");
    } catch (err) {
      toastError(errorText(err, "Could not delete form."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <FormsNav />
        <IconButton to="/forms/new" variant="primary" icon={<PlusIcon />} label="Create form" />
      </div>
      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_180px]">
        <input
          className="rounded-lg border border-slate-200 bg-white px-3 py-2"
          placeholder="Search forms"
          value={query}
          onChange={(event) => {
            setPage(1);
            setQuery(event.target.value);
          }}
        />
        <select
          className="rounded-lg border border-slate-200 bg-white px-3 py-2"
          value={status}
          onChange={(event) => {
            setPage(1);
            setStatus(event.target.value);
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-3 text-sm text-slate-500">{total} forms</p>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Responses</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-8 text-center text-slate-500" colSpan={5}>
                  Loading forms…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title="No forms yet" description="Create a form to start collecting patient responses." />
                </td>
              </tr>
            ) : (
            items.map((form) => (
              <tr key={form.id} className="border-b last:border-0">
                <td className="px-4 py-3 font-medium">{form.title}</td>
                <td className="px-4 py-3 capitalize">{form.status}</td>
                <td className="px-4 py-3">{form.submissionCount}</td>
                <td className="px-4 py-3">{new Date(form.updatedAt).toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="inline-flex items-center">
                    <IconButton to={`/forms/${form.id}/edit`} icon={<PencilIcon />} label="Edit" />
                    <IconButton icon={<ShareIcon />} label="Share" onClick={() => setShareForm(form)} />
                    <IconButton icon={<CopyIcon />} label="Duplicate" onClick={() => void run(form.id, "duplicate")} />
                    {form.status === "published" ? (
                      <IconButton
                        icon={<StopCircleIcon />}
                        label="Close"
                        onClick={() => void run(form.id, "close")}
                      />
                    ) : null}
                    <IconButton
                      variant="danger"
                      icon={<TrashIcon />}
                      label="Delete"
                      onClick={() => setPendingDelete(form)}
                    />
                  </div>
                </td>
              </tr>
            ))
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm">
        <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>
          Next
        </button>
      </div>

      <ShareFormDialog
        open={Boolean(shareForm)}
        form={shareForm}
        title={shareForm?.title || ""}
        publishing={publishing}
        onClose={() => {
          if (!publishing) setShareForm(null);
        }}
        onPublish={publishShareTarget}
      />

      {pendingDelete ? (
        <ConfirmModal
          title="Delete form?"
          description={`Delete “${pendingDelete.title}”? This removes the form and its responses. This cannot be undone.`}
          confirmLabel="Delete"
          loading={deleting}
          onConfirm={() => void confirmDelete()}
          onCancel={() => {
            if (!deleting) setPendingDelete(null);
          }}
        />
      ) : null}
    </div>
  );
}
