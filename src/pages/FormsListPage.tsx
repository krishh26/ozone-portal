import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formAction, listForms, type ClinicForm, type FormStatus } from "../api/client";
import { FormsNav } from "../forms/FormsNav";
import { ApiError } from "../lib/api";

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
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await listForms({ page, q: query.trim() || undefined, status: status || undefined });
      setItems(result.items);
      setPages(result.pages);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load forms.");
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
        navigate(`/forms/${result.id}/edit`);
        return;
      }
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Action failed.");
    }
  }

  return (
    <div>
      <FormsNav />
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
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-500">Loading forms…</p> : null}
      {!loading && items.length === 0 ? <p className="text-sm text-slate-500">No forms yet.</p> : null}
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
            {items.map((form) => (
              <tr key={form.id} className="border-b last:border-0">
                <td className="px-4 py-3 font-medium">{form.title}</td>
                <td className="px-4 py-3 capitalize">{form.status}</td>
                <td className="px-4 py-3">{form.submissionCount}</td>
                <td className="px-4 py-3">{new Date(form.updatedAt).toLocaleString("en-IN")}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link className="text-amber-800" to={`/forms/${form.id}/edit`}>
                      Edit
                    </Link>
                    <button type="button" className="text-slate-700" onClick={() => void run(form.id, "duplicate")}>
                      Duplicate
                    </button>
                    {form.status === "published" ? (
                      <button type="button" className="text-slate-700" onClick={() => void run(form.id, "close")}>
                        Close
                      </button>
                    ) : null}
                    {form.status !== "archived" ? (
                      <button type="button" className="text-red-700" onClick={() => void run(form.id, "archive")}>
                        Archive
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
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
    </div>
  );
}
