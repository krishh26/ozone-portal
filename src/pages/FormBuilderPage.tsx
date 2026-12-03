import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { formAction, getForm, saveForm, type ClinicForm, type FormField } from "../api/client";
import { ConfirmModal } from "../components/ConfirmModal";
import { ArrowLeftIcon, EyeIcon } from "../components/icons";
import { FormRenderer } from "../forms/FormRenderer";
import { RespondentEmailField } from "../forms/RespondentEmailField";
import { FormResponsesPanel } from "../forms/FormResponsesPanel";
import { FormSettingsPanel, type FormDraft } from "../forms/FormSettingsPanel";
import { QuestionCard } from "../forms/QuestionCard";
import { QuestionToolbar } from "../forms/QuestionToolbar";
import { ShareFormDialog } from "../forms/ShareLink";
import { publicFormUrl } from "../config/env";
import {
  applyQuestionType,
  blankField,
  deleteSection,
  duplicateField,
  duplicateSection,
  moveRange,
  moveSection,
  sectionRanges,
  type MenuType,
} from "../forms/fields";
import {
  FormLogoIcon,
  RedoIcon,
  SettingsGearIcon,
  UndoIcon,
} from "../forms/gformIcons";
import "../forms/gform.css";
import { errorText, toastError, toastSuccess } from "../lib/toast";

function freshDraft(): FormDraft {
  return {
    title: "Untitled form",
    description: "",
    fields: [blankField("radio")],
    settings: {
      confirmationMessage: "Thank you. Your response has been recorded.",
      consentText:
        "This form may collect health information for Madhuram Ozone clinic care. Submit only if you agree to the clinic using your answers for that purpose.",
    },
  };
}

function prepareDraft(draft: FormDraft): FormDraft {
  return {
    ...draft,
    title: draft.title.trim() || "Untitled form",
    fields: draft.fields.map((field, index) => ({
      ...field,
      label: field.label.trim() || (field.type === "heading" ? `Section ${index + 1}` : "Untitled question"),
      options: field.options.map((option, optionIndex) => ({
        ...option,
        label: option.label.trim() || `Option ${optionIndex + 1}`,
      })),
    })),
  };
}

type Tab = "questions" | "responses" | "settings";
type Selection = "header" | number;
type SaveStatus = "saved" | "unsaved" | "saving" | "error";

function unwrapForm(result: ClinicForm | { form: ClinicForm }, fallback: ClinicForm) {
  if ("form" in result && result.form) return result.form;
  if ("id" in result) return result;
  return fallback;
}

function snapshot(draft: FormDraft) {
  return JSON.stringify({
    title: draft.title,
    description: draft.description,
    fields: draft.fields,
    settings: draft.settings,
  });
}

export function FormBuilderPage() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<ClinicForm | null>(null);
  const [draft, setDraft] = useState<FormDraft>(freshDraft);
  const [selected, setSelected] = useState<Selection>("header");
  const [tab, setTab] = useState<Tab>("questions");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [loading, setLoading] = useState(Boolean(formId));
  const [past, setPast] = useState<FormDraft[]>([]);
  const [future, setFuture] = useState<FormDraft[]>([]);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ index: number; section: boolean } | null>(null);
  const [previewValues, setPreviewValues] = useState<Record<string, string | string[]>>({});
  const [previewEmail, setPreviewEmail] = useState("");
  const lastSaved = useRef("");
  const saveGen = useRef(0);
  const skipHistory = useRef(false);
  const skipLoad = useRef(false);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    if (!formId) {
      skipHistory.current = true;
      const next = freshDraft();
      setForm(null);
      setDraft(next);
      setSelected("header");
      setPast([]);
      setFuture([]);
      lastSaved.current = "";
      setSaveStatus("unsaved");
      setLoading(false);
      return;
    }
    if (skipLoad.current) {
      skipLoad.current = false;
      return;
    }
    setLoading(true);
    getForm(formId)
      .then((loaded) => {
        const next: FormDraft = {
          title: loaded.title,
          description: loaded.description,
          fields: loaded.fields,
          settings: loaded.settings,
        };
        skipHistory.current = true;
        setForm(loaded);
        setDraft(next);
        lastSaved.current = snapshot(next);
        setSaveStatus("saved");
        setPast([]);
        setFuture([]);
      })
      .catch((err) => toastError(errorText(err, "Could not load form.")))
      .finally(() => setLoading(false));
  }, [formId]);

  const commit = useCallback((next: FormDraft | ((current: FormDraft) => FormDraft)) => {
    setDraft((current) => {
      const resolved = typeof next === "function" ? next(current) : next;
      if (!skipHistory.current) {
        setPast((stack) => [...stack.slice(-40), current]);
        setFuture([]);
      }
      skipHistory.current = false;
      return resolved;
    });
  }, []);

  useEffect(() => {
    if (loading) return;
    const encoded = snapshot(draft);
    if (encoded === lastSaved.current) {
      setSaveStatus((status) => (status === "error" ? status : "saved"));
      return;
    }
    setSaveStatus("unsaved");
    const gen = ++saveGen.current;
    const timer = window.setTimeout(async () => {
      const payload = prepareDraft(draft);
      setSaveStatus("saving");
      try {
        const saved = await saveForm(payload, form?.id);
        if (gen !== saveGen.current) return;
        if (!saved?.id) throw new Error("Save did not return a form id");
        lastSaved.current = snapshot(draft);
        setForm(saved);
        setSaveStatus("saved");
        if (!formId) {
          skipLoad.current = true;
          navigate(`/forms/${saved.id}/edit`, { replace: true });
        }
      } catch (err) {
        if (gen !== saveGen.current) return;
        setSaveStatus("error");
        toastError(errorText(err, "Could not save draft."));
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [draft, form?.id, formId, loading, navigate]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const combo = event.ctrlKey || event.metaKey;
      if (!combo) return;
      const target = event.target as HTMLElement | null;
      const inField = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        if (inField && (target as HTMLInputElement).value) return;
        event.preventDefault();
        undo();
      }
      if (event.key.toLowerCase() === "y" || (event.key.toLowerCase() === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function undo() {
    setPast((stack) => {
      if (!stack.length) return stack;
      const previous = stack[stack.length - 1];
      setFuture((next) => [draftRef.current, ...next].slice(0, 40));
      skipHistory.current = true;
      setDraft(previous);
      return stack.slice(0, -1);
    });
  }

  function redo() {
    setFuture((stack) => {
      if (!stack.length) return stack;
      const [next, ...rest] = stack;
      setPast((pastStack) => [...pastStack, draftRef.current].slice(-40));
      skipHistory.current = true;
      setDraft(next);
      return rest;
    });
  }

  function updateField(index: number, patch: Partial<FormField>) {
    commit((current) => ({
      ...current,
      fields: current.fields.map((field, fieldIndex) => (fieldIndex === index ? { ...field, ...patch } : field)),
    }));
  }

  function insertAt(index: number, field: FormField) {
    commit((current) => {
      const next = [...current.fields];
      next.splice(index, 0, field);
      return { ...current, fields: next };
    });
    setSelected(index);
  }

  function insertAfterSelection(field: FormField) {
    const index = selected === "header" ? 0 : selected + 1;
    insertAt(Math.min(index, draft.fields.length), field);
  }

  async function persistNow() {
    const payload = prepareDraft(draft);
    const gen = ++saveGen.current;
    setSaveStatus("saving");
    const saved = await saveForm(payload, form?.id);
    if (!saved?.id) throw new Error("Save did not return a form id");
    if (gen !== saveGen.current) return saved;
    lastSaved.current = snapshot(draft);
    setForm(saved);
    setSaveStatus("saved");
    if (!formId) {
      skipLoad.current = true;
      navigate(`/forms/${saved.id}/edit`, { replace: true });
    }
    return saved;
  }

  async function onPublish() {
    try {
      setPublishing(true);
      const saved = await persistNow();
      const result = await formAction(saved.id, "publish");
      setForm(unwrapForm(result, saved));
      toastSuccess("Form published.");
    } catch (err) {
      setSaveStatus("error");
      toastError(errorText(err, "Could not publish."));
    } finally {
      setPublishing(false);
    }
  }

  async function openShare() {
    try {
      if (!form?.publicId) await persistNow();
      setShareOpen(true);
    } catch (err) {
      toastError(errorText(err, "Could not prepare a share link yet."));
    }
  }

  async function onAcceptingChange(accepting: boolean) {
    if (!form) return;
    try {
      if (accepting) await onPublish();
      else {
        const next = await formAction(form.id, "close");
        setForm(unwrapForm(next, form));
        toastSuccess("Form is no longer accepting responses.");
      }
    } catch (err) {
      toastError(errorText(err, "Could not update response collection."));
    }
  }

  const ranges = useMemo(() => sectionRanges(draft.fields), [draft.fields]);
  const showSectionChrome = ranges.some((range) => range.headingIndex != null);
  const responseCount = form?.submissionCount ?? 0;
  const saveLabel =
    saveStatus === "saving"
      ? "Saving…"
      : saveStatus === "unsaved"
        ? "Unsaved changes"
        : saveStatus === "error"
          ? "Save failed"
          : "Saved";

  function sectionLabelFor(index: number) {
    if (!showSectionChrome) return undefined;
    const rangeIndex = ranges.findIndex((range) => range.headingIndex === index);
    if (rangeIndex < 0) return undefined;
    const numbered = ranges.filter((range) => range.headingIndex != null);
    const number = numbered.findIndex((range) => range.headingIndex === index) + 1;
    return `Section ${number} of ${numbered.length}`;
  }

  return (
    <div className="gform-workspace">
      <header className="gform-topbar">
        <div className="gform-topbar-left">
          <button type="button" className="gform-back" onClick={() => navigate("/forms")}>
            <ArrowLeftIcon className="h-4 w-4" />
            Back
          </button>
          <button type="button" className="gform-form-icon" title="All forms" onClick={() => navigate("/forms")}>
            <FormLogoIcon />
          </button>
          <input
            className="gform-title-input"
            value={draft.title}
            onChange={(event) => commit((current) => ({ ...current, title: event.target.value }))}
            onFocus={() => setSelected("header")}
          />
          <span className={`gform-save-status${saveStatus === "error" ? " is-error" : ""}`}>{saveLabel}</span>
        </div>
        <div className="gform-topbar-actions">
          <button type="button" className="gform-icon-btn" title="Preview" onClick={() => setPreviewOpen(true)}>
            <EyeIcon className="h-5 w-5" />
          </button>
          <button type="button" className="gform-icon-btn" title="Undo" disabled={!past.length} onClick={undo}>
            <UndoIcon />
          </button>
          <button type="button" className="gform-icon-btn" title="Redo" disabled={!future.length} onClick={redo}>
            <RedoIcon />
          </button>
          <button type="button" className="gform-icon-btn" title="Settings" onClick={() => setTab("settings")}>
            <SettingsGearIcon />
          </button>
          <button type="button" className="gform-share" onClick={() => void openShare()}>
            Share
          </button>
          <button type="button" className="gform-publish" onClick={() => void onPublish()} disabled={publishing}>
            {form?.status === "published" ? "Published" : publishing ? "Publishing…" : "Publish"}
          </button>
        </div>
      </header>

      <nav className="gform-tabbar" aria-label="Form editor">
        <button
          type="button"
          className={`gform-tab${tab === "questions" ? " is-active" : ""}`}
          onClick={() => setTab("questions")}
        >
          Questions
        </button>
        <button
          type="button"
          className={`gform-tab${tab === "responses" ? " is-active" : ""}`}
          onClick={() => setTab("responses")}
        >
          Responses
          <span className="gform-tab-count">{responseCount}</span>
        </button>
        <button
          type="button"
          className={`gform-tab${tab === "settings" ? " is-active" : ""}`}
          onClick={() => setTab("settings")}
        >
          Settings
        </button>
      </nav>

      {loading ? <p className="gform-empty">Loading form…</p> : null}

      {!loading && tab === "questions" ? (
        <div className="gform-stage">
          <div className="gform-column">
            <article
              className={`gform-card gform-card--title${selected === "header" ? " is-selected" : ""}`}
              onClick={() => setSelected("header")}
            >
              <div className="gform-card-body">
                <input
                  className="gform-underline-input gform-title-xl"
                  value={draft.title}
                  placeholder="Form title"
                  onChange={(event) => commit((current) => ({ ...current, title: event.target.value }))}
                />
                <textarea
                  className="gform-desc-input"
                  rows={2}
                  placeholder="Form description"
                  value={draft.description}
                  onChange={(event) => commit((current) => ({ ...current, description: event.target.value }))}
                />
              </div>
            </article>

            {draft.fields.map((field, index) => {
              const rangeIndex = ranges.findIndex((range) => index >= range.start && index < range.end);
              const range = ranges[rangeIndex];
              return (
                <div key={field.fieldId}>
                  <QuestionCard
                    field={field}
                    index={index}
                    selected={selected === index}
                    isSection={field.type === "heading"}
                    sectionLabel={sectionLabelFor(index)}
                    otherFields={draft.fields.filter(
                      (item) => item.fieldId !== field.fieldId && item.type !== "heading",
                    )}
                    onSelect={() => setSelected(index)}
                    onChange={(patch) => updateField(index, patch)}
                    onType={(type: MenuType) => updateField(index, applyQuestionType(field, type))}
                    onDuplicate={() => {
                      if (field.type === "heading") {
                        commit((current) => ({ ...current, fields: duplicateSection(current.fields, rangeIndex) }));
                        return;
                      }
                      const copy = duplicateField(field);
                      insertAt(index + 1, copy);
                    }}
                    onDelete={() => setDeleteTarget({ index, section: field.type === "heading" })}
                    onDragStart={setDragFrom}
                    onDrop={(to) => {
                      if (dragFrom == null || dragFrom === to) return;
                      commit((current) => ({ ...current, fields: moveRange(current.fields, dragFrom, to) }));
                      setSelected(to);
                      setDragFrom(null);
                    }}
                  />
                  {field.type === "heading" && range && selected === index ? (
                    <div className="gform-section-actions">
                      <button
                        type="button"
                        className="gform-text-btn"
                        disabled={rangeIndex <= 0}
                        onClick={() =>
                          commit((current) => ({ ...current, fields: moveSection(current.fields, rangeIndex, -1) }))
                        }
                      >
                        Move section up
                      </button>
                      <button
                        type="button"
                        className="gform-text-btn"
                        disabled={rangeIndex >= ranges.length - 1}
                        onClick={() =>
                          commit((current) => ({ ...current, fields: moveSection(current.fields, rangeIndex, 1) }))
                        }
                      >
                        Move section down
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <QuestionToolbar
            onAddQuestion={() => insertAfterSelection(blankField("radio"))}
            onAddTitle={() => insertAfterSelection(blankField("heading"))}
            onAddSection={() => insertAfterSelection(blankField("heading"))}
          />
        </div>
      ) : null}

      {!loading && tab === "responses" ? (
        <FormResponsesPanel
          formId={form?.id}
          submissionCount={responseCount}
          fields={draft.fields}
          onTotalChange={(total) =>
            setForm((current) => (current && current.submissionCount !== total ? { ...current, submissionCount: total } : current))
          }
        />
      ) : null}

      {!loading && tab === "settings" ? (
        <FormSettingsPanel
          draft={draft}
          form={form}
          onChange={(patch) => commit((current) => ({ ...current, ...patch }))}
          onAcceptingChange={(accepting) => void onAcceptingChange(accepting)}
        />
      ) : null}

      {previewOpen ? (
        <div className="gform-preview-layer">
          <div className="gform-preview-bar">
            <strong>Preview</strong>
            <div>
              {form?.status === "published" && form.publicId ? (
                <a
                  className="gform-text-btn"
                  href={publicFormUrl(form.publicId)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open public form
                </a>
              ) : (
                <span className="gform-muted">Drafts are not publicly available until published.</span>
              )}
              <button type="button" className="gform-text-btn" onClick={() => setPreviewOpen(false)}>
                Close
              </button>
            </div>
          </div>
          <div className="gform-preview-body">
            <div className="gform-public-col">
              <article className="gform-public-title">
                <p className="gform-muted" style={{ letterSpacing: "0.16em", fontSize: 11, fontWeight: 600 }}>
                  MADHURAM OZONE
                </p>
                <h1>{draft.title || "Untitled form"}</h1>
                {draft.description ? <p>{draft.description}</p> : null}
              </article>
              <RespondentEmailField value={previewEmail} onChange={setPreviewEmail} />
              <FormRenderer
                variant="public"
                fields={draft.fields.filter((field) => field.type !== "email")}
                values={previewValues}
                onChange={(fieldId, value) => setPreviewValues((current) => ({ ...current, [fieldId]: value }))}
              />
            </div>
          </div>
        </div>
      ) : null}

      <ShareFormDialog
        open={shareOpen}
        form={form}
        title={draft.title}
        publishing={publishing}
        onClose={() => setShareOpen(false)}
        onPublish={onPublish}
      />

      {deleteTarget ? (
        <ConfirmModal
          title={deleteTarget.section ? "Delete section?" : "Delete question?"}
          description={
            deleteTarget.section
              ? "This removes the section heading and the questions in that section."
              : "This question will be removed from the form."
          }
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            const target = deleteTarget;
            commit((current) => {
              if (target.section) {
                const index = sectionRanges(current.fields).findIndex(
                  (range) => range.headingIndex === target.index || (range.start <= target.index && target.index < range.end),
                );
                return { ...current, fields: deleteSection(current.fields, index) };
              }
              return { ...current, fields: current.fields.filter((_, fieldIndex) => fieldIndex !== target.index) };
            });
            setSelected("header");
            setDeleteTarget(null);
          }}
        />
      ) : null}
    </div>
  );
}
