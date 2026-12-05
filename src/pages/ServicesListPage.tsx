import { useCallback, useEffect, useState } from "react";
import { deleteClinicService, listClinicServices, type ClinicService } from "../api/client";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { IconButton } from "../components/IconButton";
import { DetailRow, Modal } from "../components/Modal";
import { EyeIcon, PencilIcon, PlusIcon, TrashIcon } from "../components/icons";
import { errorText, toastError, toastSuccess } from "../lib/toast";

export function ServicesListPage() {
  const [items, setItems] = useState<ClinicService[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ClinicService | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ClinicService | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listClinicServices());
    } catch (err) {
      toastError(errorText(err, "Could not load services."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteClinicService(pendingDelete.id);
      setItems((current) => current.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
      toastSuccess("Service deleted.");
    } catch (err) {
      toastError(errorText(err, "Could not delete service."));
    } finally {
      setDeleting(false);
    }
  }

  const filtered = items.filter((service) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      service.name.toLowerCase().includes(q) ||
      service.category.toLowerCase().includes(q) ||
      service.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Treatments published here appear on the clinic website services page.
        </p>
        <IconButton to="/services/new" variant="primary" icon={<PlusIcon />} label="New service" />
      </div>

      <input
        className="mb-4 w-full max-w-md rounded-lg border border-slate-200 bg-white px-3 py-2"
        placeholder="Search name, category, slug…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan={5}>
                    Loading services…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState title="No services yet" description="Add a treatment to show it on the clinic website." />
                  </td>
                </tr>
              ) : (
                filtered.map((service) => (
                  <tr key={service.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <p className="font-medium">{service.name}</p>
                      <p className="text-xs text-slate-400">/services/{service.slug}</p>
                    </td>
                    <td className="px-4 py-3">{service.category}</td>
                    <td className="px-4 py-3">{service.startingPrice || "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          service.published
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {service.published ? "published" : "draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end">
                        <IconButton
                          icon={<EyeIcon />}
                          label="View details"
                          onClick={() => setSelected(service)}
                        />
                        <IconButton to={`/services/${service.id}`} icon={<PencilIcon />} label="Edit" />
                        <IconButton
                          variant="danger"
                          icon={<TrashIcon />}
                          label="Delete"
                          onClick={() => setPendingDelete(service)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete ? (
        <ConfirmModal
          title="Delete service"
          description={`Delete “${pendingDelete.name}”? This removes it from the website.`}
          loading={deleting}
          onConfirm={() => void confirmDelete()}
          onCancel={() => {
            if (!deleting) setPendingDelete(null);
          }}
        />
      ) : null}

      {selected ? (
        <Modal title={selected.name} subtitle={`/services/${selected.slug}`} onClose={() => setSelected(null)}>
          {selected.image ? (
            <img src={selected.image} alt="" className="mb-4 h-40 w-full rounded-xl object-cover" />
          ) : null}
          <dl>
            <DetailRow label="Category">
              <span className="capitalize">{selected.category}</span>
            </DetailRow>
            <DetailRow label="Duration">{selected.duration || "—"}</DetailRow>
            <DetailRow label="Starting price">{selected.startingPrice || "—"}</DetailRow>
            <DetailRow label="Status">{selected.published ? "published" : "draft"}</DetailRow>
            <DetailRow label="Description">{selected.shortDesc || "—"}</DetailRow>
          </dl>
        </Modal>
      ) : null}
    </div>
  );
}
