"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type PipelineStatus =
  | "Ideation"
  | "Pre-production"
  | "Production"
  | "Editing"
  | "Scheduled"
  | "Published";

type Checkpoint = {
  id: string;
  label: string;
  done: boolean;
};

type VideoIdea = {
  id: string;
  title: string;
  objective: string;
  keywords: string[];
  publishDate?: string;
  status: PipelineStatus;
  checkpoints: Checkpoint[];
  velocityTag?: string;
};

type DraftIdea = {
  title: string;
  objective: string;
  keywords: string;
  publishDate: string;
};

const STORAGE_KEY = "creatorcontrol.pipeline";

const STATUS_ORDER: PipelineStatus[] = [
  "Ideation",
  "Pre-production",
  "Production",
  "Editing",
  "Scheduled",
  "Published",
];

const DEFAULT_CHECKPOINTS: Checkpoint[] = [
  { id: "research", label: "Research & outline", done: false },
  { id: "script", label: "Script draft", done: false },
  { id: "thumb", label: "Thumbnail concept", done: false },
  { id: "record", label: "Record footage", done: false },
  { id: "edit", label: "Edit locked", done: false },
];

let clientCounter = 0;

function uid(prefix: string) {
  clientCounter += 1;
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${clientCounter}`;
}

function createCheckpoint(label: string): Checkpoint {
  return {
    id: uid(label.toLowerCase().replace(/\s+/g, "-")),
    label,
    done: false,
  };
}

function createIdea(draft: DraftIdea): VideoIdea {
  const keywords = draft.keywords
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  return {
    id: uid("idea"),
    title: draft.title,
    objective: draft.objective,
    keywords,
    publishDate: draft.publishDate,
    status: "Ideation",
    checkpoints: DEFAULT_CHECKPOINTS.map((checkpoint) => ({
      ...checkpoint,
      id: uid(checkpoint.id),
    })),
  };
}

function calculateVelocityTag(idea: VideoIdea) {
  if (!idea.publishDate) return undefined;
  const due = new Date(idea.publishDate).getTime();
  const diffDays = Math.round(
    (due - Date.now()) / (1000 * 60 * 60 * 24),
  );
  if (Number.isNaN(diffDays)) return undefined;
  if (diffDays <= 0) return "Overdue";
  if (diffDays <= 2) return "Rush";
  if (diffDays <= 7) return "On track";
  return "Scheduled";
}

export function ContentPlanner() {
  const [ideas, setIdeas] = useState<VideoIdea[]>(() => {
    if (typeof window === "undefined") return [];
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored) as VideoIdea[];
    } catch {
      return [];
    }
  });
  const [draft, setDraft] = useState<DraftIdea>({
    title: "",
    objective: "",
    keywords: "",
    publishDate: "",
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
  }, [ideas]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.title || !draft.objective) return;

    const idea = createIdea(draft);
    idea.velocityTag = calculateVelocityTag(idea);

    setIdeas((prev) => [idea, ...prev]);
    setDraft({ title: "", objective: "", keywords: "", publishDate: "" });
  }

  function updateStatus(id: string, status: PipelineStatus) {
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status } : item,
      ),
    );
  }

  function toggleCheckpoint(id: string, checkpointId: string) {
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              checkpoints: item.checkpoints.map((checkpoint) =>
                checkpoint.id === checkpointId
                  ? { ...checkpoint, done: !checkpoint.done }
                  : checkpoint,
              ),
            }
          : item,
      ),
    );
  }

  function removeIdea(id: string) {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
  }

  function duplicateIdea(id: string) {
    const source = ideas.find((item) => item.id === id);
    if (!source) return;
    const clone: VideoIdea = {
      ...source,
      id: uid("idea"),
      status: "Ideation",
      checkpoints: source.checkpoints.map((checkpoint) =>
        createCheckpoint(checkpoint.label),
      ),
      velocityTag: undefined,
    };
    setIdeas((prev) => [clone, ...prev]);
  }

  const grouped = useMemo(() => {
    return STATUS_ORDER.map((status) => ({
      status,
      items: ideas.filter((idea) => idea.status === status),
    }));
  }, [ideas]);

  const progression = useMemo(() => {
    if (!ideas.length) return 0;
    const completed = ideas.filter((idea) => idea.status === "Published").length;
    return Math.round((completed / ideas.length) * 100);
  }, [ideas]);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
      <header className="flex flex-col gap-3 border-b border-white/10 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-white">
              Content pipeline automation
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Standardize production across ideas, auto-track progress, and keep sprints ready for handoff.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-200">
              Publish rate
            </span>
            <span className="text-lg font-semibold text-white">
              {progression}%
            </span>
          </div>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-black/40 p-4 md:grid-cols-[1.2fr,1fr,1fr]"
      >
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          Episode title
          <input
            value={draft.title}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, title: event.target.value }))
            }
            placeholder="Turn one idea into 10 Shorts"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
            required
          />
        </label>
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          Objective
          <input
            value={draft.objective}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, objective: event.target.value }))
            }
            placeholder="Upsell Notion template"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
            required
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
            Keywords
            <input
              value={draft.keywords}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, keywords: event.target.value }))
              }
              placeholder="youtube automation, shorts workflow"
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
            />
          </label>
          <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
            Target publish
            <input
              type="date"
              value={draft.publishDate}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, publishDate: event.target.value }))
              }
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
            />
          </label>
        </div>
        <button
          type="submit"
          className="md:col-span-3 rounded-xl bg-emerald-400 px-5 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-300"
        >
          Add to pipeline
        </button>
      </form>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {grouped.map((column) => (
          <article
            key={column.status}
            className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4"
          >
            <header className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-200">
                {column.status}
              </h3>
              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-slate-200">
                {column.items.length}
              </span>
            </header>
            <div className="flex flex-col gap-3">
              {column.items.length ? (
                column.items.map((idea) => (
                  <div
                    key={idea.id}
                    className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-white">{idea.title}</p>
                        <p className="text-xs text-slate-300">
                          {idea.objective}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {idea.velocityTag ? (
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              idea.velocityTag === "Overdue"
                                ? "border border-rose-500/40 bg-rose-500/20 text-rose-100"
                                : idea.velocityTag === "Rush"
                                  ? "border border-amber-500/40 bg-amber-500/20 text-amber-100"
                                  : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                            }`}
                          >
                            {idea.velocityTag}
                          </span>
                        ) : null}
                        <button
                          onClick={() => duplicateIdea(idea.id)}
                          className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-emerald-300 hover:text-emerald-200"
                          type="button"
                        >
                          Clone
                        </button>
                        <button
                          onClick={() => removeIdea(idea.id)}
                          className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-rose-400 hover:text-rose-200"
                          type="button"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    {idea.keywords.length ? (
                      <ul className="flex flex-wrap gap-2 text-xs text-emerald-200">
                        {idea.keywords.map((keyword) => (
                          <li
                            key={keyword}
                            className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1"
                          >
                            {keyword}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-xs uppercase tracking-widest text-slate-400">
                        Advance stage
                        <select
                          value={idea.status}
                          onChange={(event) =>
                            updateStatus(idea.id, event.target.value as PipelineStatus)
                          }
                          className="ml-2 rounded-lg border border-white/10 bg-black/40 px-3 py-1 text-xs text-slate-100 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/30"
                        >
                          {STATUS_ORDER.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                      {idea.publishDate ? (
                        <span className="text-xs uppercase tracking-widest text-slate-400">
                          Due {new Date(idea.publishDate).toLocaleDateString()}
                        </span>
                      ) : null}
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                      <p className="text-xs uppercase tracking-widest text-slate-400">
                        Automations checklist
                      </p>
                      <ul className="mt-2 flex flex-col gap-2">
                        {idea.checkpoints.map((checkpoint) => (
                          <li key={checkpoint.id} className="flex items-center justify-between text-sm text-slate-200">
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                className="h-4 w-4 rounded border border-white/20 bg-black/40 text-emerald-400 focus:ring-emerald-400"
                                checked={checkpoint.done}
                                onChange={() => toggleCheckpoint(idea.id, checkpoint.id)}
                              />
                              <span>{checkpoint.label}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))
              ) : (
                <p className="rounded-lg border border-dashed border-white/10 bg-black/20 px-3 py-8 text-center text-xs uppercase tracking-widest text-slate-500">
                  Nothing queued
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
