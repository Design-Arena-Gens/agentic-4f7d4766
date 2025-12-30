"use client";

import { useState } from "react";

type Recipe = {
  id: string;
  name: string;
  trigger: string;
  actions: string[];
  integration: string;
  snippet: string;
};

const RECIPES: Recipe[] = [
  {
    id: "script-reminder",
    name: "Scripts ready reminder",
    trigger: "When a video status moves to Editing",
    actions: [
      "Post a Slack summary with outstanding tasks",
      "Assign editor in Notion and set due date",
    ],
    integration: "Zapier + Slack + Notion",
    snippet: `if (status === "Editing") {
  await slack.postMessage({
    channel: process.env.SLACK_CHANNEL,
    text: \`🎬 Script ready for ${"${title}"}\`,
  });
  await notion.updateTask({ title, dueDate });
}`,
  },
  {
    id: "auto-shorts",
    name: "Auto-generate Shorts queue",
    trigger: "When a video is marked Published",
    actions: [
      "Create three Shorts prompts in Airtable",
      "Send recap email with analytics targets",
    ],
    integration: "Make + Airtable + Gmail",
    snippet: `if (status === "Published") {
  const ideas = buildShortIdeas(title);
  await airtable.append({ ideas });
  await gmail.send({ subject: "Shorts batch ready", body: ideas.join("\\n") });
}`,
  },
  {
    id: "description-audit",
    name: "Description compliance audit",
    trigger: "Every Monday 9am",
    actions: [
      "Scan latest uploads for missing CTAs",
      "Open Asana task if compliance fails",
    ],
    integration: "n8n + YouTube API + Asana",
    snippet: `const issues = await youtube.scan({ checklist });
if (issues.length) {
  await asana.createTask({
    name: "Fix description gaps",
    notes: issues.join("\\n"),
  });
}`,
  },
];

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function AutomationPlaybooks() {
  const [enabled, setEnabled] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  function toggleRecipe(id: string) {
    setEnabled((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleCopy(snippet: string, id: string) {
    copy(snippet).then((ok) => {
      if (!ok) return;
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
      <header className="flex flex-col gap-3 border-b border-white/10 pb-6">
        <h2 className="text-2xl font-semibold text-white">Automation playbooks</h2>
        <p className="max-w-2xl text-sm text-slate-300">
          Toggle the automations you rely on, hand teammates ready-to-run snippets, and keep ops in sync.
        </p>
      </header>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {RECIPES.map((recipe) => {
          const isActive = enabled.includes(recipe.id);
          return (
            <article
              key={recipe.id}
              className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4"
            >
              <header className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {recipe.name}
                  </h3>
                  <p className="text-xs uppercase tracking-widest text-emerald-200">
                    {recipe.integration}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRecipe(recipe.id)}
                  className={`rounded-full px-3 py-1 text-xs transition ${
                    isActive
                      ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-100"
                      : "border border-white/10 bg-white/10 text-slate-200 hover:border-emerald-300 hover:text-emerald-200"
                  }`}
                >
                  {isActive ? "Active" : "Activate"}
                </button>
              </header>
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400">
                  Trigger
                </p>
                <p className="text-sm text-slate-200">{recipe.trigger}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400">
                  Actions
                </p>
                <ul className="mt-2 flex flex-col gap-2 text-sm text-slate-200">
                  {recipe.actions.map((action) => (
                    <li key={action} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-xs uppercase tracking-widest text-slate-400">
                  Snippet
                </p>
                <pre className="h-32 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-3 text-xs text-emerald-100">
                  <code>{recipe.snippet}</code>
                </pre>
                <button
                  type="button"
                  onClick={() => handleCopy(recipe.snippet, recipe.id)}
                  className="self-start rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-emerald-300 hover:text-emerald-200"
                >
                  {copied === recipe.id ? "Copied" : "Copy"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
