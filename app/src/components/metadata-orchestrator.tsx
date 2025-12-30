"use client";

import { FormEvent, useState } from "react";

type GeneratorForm = {
  topic: string;
  audience: string;
  tone: "Bold" | "Educational" | "Entertaining";
  cta: string;
  length: "Short" | "Medium" | "Deep dive";
  keywords: string;
};

type GeneratedOutput = {
  title: string;
  description: string;
  tags: string[];
  timeline: string[];
};

const TONE_PREFIX: Record<GeneratorForm["tone"], string> = {
  Bold: "⚡️",
  Educational: "🎓",
  Entertaining: "🎬",
};

function buildTitle(form: GeneratorForm) {
  const focus = form.topic.trim();
  const audience = form.audience.trim();
  const cta = form.cta.trim();
  const toneGlyph = TONE_PREFIX[form.tone];

  const hook =
    form.length === "Short"
      ? "In 5 Minutes"
      : form.length === "Medium"
        ? "Step-by-Step"
        : "Full Blueprint";

  return `${toneGlyph} ${focus} for ${audience}: ${hook} + ${cta}`;
}

function buildDescription(form: GeneratorForm) {
  const keywordList = form.keywords
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const intro = `Ready to ${form.cta.toLowerCase()}? In this video we show ${form.audience.toLowerCase()} how to ${form.topic.toLowerCase()}.`;

  const whatYoullLearn = [
    `• Workflow automation: ${form.topic}`,
    "• Tools & templates linked below",
    `• Practical prompts to remove production bottlenecks`,
  ];

  const resources = [
    "🔗 Resources mentioned:",
    "CreatorControl production board → https://creatorcontrol.example.com",
    "Automation templates → https://creatorcontrol.example.com/templates",
  ];

  const keywordsLine = keywordList.length
    ? `\nTags: ${keywordList.map((item) => `#${item.replace(/\s+/g, "")}`).join(" ")}`
    : "";

  return [intro, "", "What you'll learn:", ...whatYoullLearn, "", ...resources].join(
    "\n",
  ) + keywordsLine;
}

function buildTags(form: GeneratorForm) {
  const base = [
    "youtubeautomation",
    "creatoreconomy",
    "workflow",
    form.topic.replace(/\s+/g, "").toLowerCase(),
  ];
  const keywords = form.keywords
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...base, ...keywords])).slice(0, 15);
}

function buildTimeline(form: GeneratorForm) {
  const checkpoints =
    form.length === "Short"
      ? ["00:00 Intro", "00:30 Setup", "02:00 Automation demo", "04:30 CTA"]
      : form.length === "Medium"
        ? [
            "00:00 Hook",
            "01:30 Framework",
            "05:00 Case study",
            "08:00 Tool stack",
            "11:00 CTA",
          ]
        : [
            "00:00 Strategy overview",
            "03:00 Infrastructure",
            "08:00 Automation recipes",
            "15:00 Analytics + next steps",
            "19:00 CTA",
          ];
  return checkpoints;
}

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function MetadataOrchestrator() {
  const [form, setForm] = useState<GeneratorForm>({
    topic: "",
    audience: "creators",
    tone: "Educational",
    cta: "launch an automated publishing system",
    length: "Medium",
    keywords: "",
  });
  const [output, setOutput] = useState<GeneratedOutput | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.topic) return;
    const generated: GeneratedOutput = {
      title: buildTitle(form),
      description: buildDescription(form),
      tags: buildTags(form),
      timeline: buildTimeline(form),
    };
    setOutput(generated);
    setCopied(null);
  }

  function handleCopy(text: string, label: string) {
    copyToClipboard(text).then((success) => {
      if (!success) return;
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
      <header className="flex flex-col gap-3 border-b border-white/10 pb-6">
        <h2 className="text-2xl font-semibold text-white">
          Metadata automation lab
        </h2>
        <p className="max-w-2xl text-sm text-slate-300">
          Generate punchy titles, descriptions, timeline markers, and tags that align with your release goals.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-black/40 p-4 md:grid-cols-2"
      >
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          Topic
          <input
            value={form.topic}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, topic: event.target.value }))
            }
            placeholder="Automate your YouTube uploads with Zapier + Notion"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
            required
          />
        </label>
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          Audience
          <input
            value={form.audience}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, audience: event.target.value }))
            }
            placeholder="Solo creators scaling to 100K subs"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
          />
        </label>
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          Tone
          <select
            value={form.tone}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                tone: event.target.value as GeneratorForm["tone"],
              }))
            }
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
          >
            <option value="Educational">Educational</option>
            <option value="Bold">Bold</option>
            <option value="Entertaining">Entertaining</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          CTA
          <input
            value={form.cta}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, cta: event.target.value }))
            }
            placeholder="launch an automated publishing system"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
          />
        </label>
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          Episode length
          <select
            value={form.length}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                length: event.target.value as GeneratorForm["length"],
              }))
            }
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
          >
            <option value="Short">Short</option>
            <option value="Medium">Medium</option>
            <option value="Deep dive">Deep dive</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400 md:col-span-2">
          Priority keywords
          <input
            value={form.keywords}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, keywords: event.target.value }))
            }
            placeholder="automation, zapier, youtube workflows"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
          />
        </label>
        <button
          type="submit"
          className="md:col-span-2 rounded-xl bg-emerald-400 px-5 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-300"
        >
          Generate launch kit
        </button>
      </form>

      {output ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <article className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <header className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Title & CTA</h3>
              <button
                type="button"
                onClick={() => handleCopy(output.title, "title")}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-emerald-300 hover:text-emerald-200"
              >
                {copied === "title" ? "Copied" : "Copy"}
              </button>
            </header>
            <p className="text-base text-slate-100">{output.title}</p>
            <div className="rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-slate-300">
              {output.timeline.map((entry) => (
                <p key={entry}>{entry}</p>
              ))}
            </div>
          </article>
          <article className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <header className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Description</h3>
              <button
                type="button"
                onClick={() => handleCopy(output.description, "description")}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-emerald-300 hover:text-emerald-200"
              >
                {copied === "description" ? "Copied" : "Copy"}
              </button>
            </header>
            <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-slate-200">
              {output.description}
            </pre>
          </article>
          <article className="lg:col-span-2 flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <header className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Tags</h3>
              <button
                type="button"
                onClick={() => handleCopy(output.tags.join(", "), "tags")}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-emerald-300 hover:text-emerald-200"
              >
                {copied === "tags" ? "Copied" : "Copy"}
              </button>
            </header>
            <ul className="flex flex-wrap gap-2 text-xs text-emerald-200">
              {output.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          </article>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-black/30 p-8 text-sm text-slate-300">
          Feed in your episode brief to get a ready-to-paste metadata pack.
        </div>
      )}
    </section>
  );
}
