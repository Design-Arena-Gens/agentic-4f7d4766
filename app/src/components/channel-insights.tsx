"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type ChannelStats = {
  snippet: {
    title: string;
    description: string;
    thumbnails?: {
      medium?: { url: string };
      high?: { url: string };
    };
  };
  statistics: {
    subscriberCount: string;
    viewCount: string;
    videoCount: string;
    hiddenSubscriberCount?: boolean;
  };
  contentDetails?: {
    relatedPlaylists?: {
      uploads?: string;
    };
  };
};

type UploadSummary = {
  id: string;
  snippet: {
    title: string;
    publishedAt: string;
    thumbnails?: {
      medium?: { url: string };
    };
  };
  contentDetails?: {
    videoId?: string;
  };
};

type ChannelPayload = {
  channel: ChannelStats;
  uploads: UploadSummary[];
};

type FormState = {
  apiKey: string;
  channelId: string;
};

const STORAGE_KEY = "creatorcontrol.channel";

const defaultFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const longFormatter = new Intl.NumberFormat("en", {
  maximumFractionDigits: 0,
});

function formatNumber(value?: string | number, compact = true) {
  if (!value) return "0";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return value.toString();
  return compact ? defaultFormatter.format(numeric) : longFormatter.format(numeric);
}

const isBrowser = typeof window !== "undefined";

function readStorage<T>(key: string) {
  if (!isBrowser) return null;
  const raw = window.localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown) {
  if (!isBrowser) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function ChannelInsights() {
  const [form, setForm] = useState<FormState>({ apiKey: "", channelId: "" });
  const [stats, setStats] = useState<ChannelPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    const stored = readStorage<{
      form: FormState;
      lastSync: string | null;
      stats: ChannelPayload | null;
    }>(STORAGE_KEY);
    if (stored?.form) {
      setForm(stored.form);
    }
    if (stored?.stats) {
      setStats(stored.stats);
    }
    if (stored?.lastSync) {
      setLastSync(stored.lastSync);
    }
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEY, { form, stats, lastSync });
  }, [form, stats, lastSync]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/channel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const message = await response.json().catch(() => ({}));
        throw new Error(message.error ?? "Failed to sync channel data.");
      }

      const payload = (await response.json()) as ChannelPayload;
      setStats(payload);
      setLastSync(new Date().toISOString());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unexpected error while syncing.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const cadence = useMemo(() => {
    if (!stats?.uploads?.length) return null;
    const dates = stats.uploads
      .map((item) => new Date(item.snippet.publishedAt).getTime())
      .sort((a, b) => b - a)
      .slice(0, 6);
    if (dates.length < 2) return null;
    const gaps = dates.slice(0, -1).map((date, index) => date - dates[index + 1]);
    if (!gaps.length) return null;
    const averageMs = gaps.reduce((acc, gap) => acc + gap, 0) / gaps.length;
    const days = Math.round(averageMs / (1000 * 60 * 60 * 24)) || 1;
    if (days <= 1) return "Daily";
    if (days === 2) return "Every other day";
    if (days <= 4) return "Twice weekly";
    if (days <= 7) return "Weekly";
    if (days <= 14) return "Biweekly";
    return "Monthly";
  }, [stats]);

  const automationSignals = useMemo(() => {
    if (!stats) return [];
    const totalViews = Number(stats.channel.statistics.viewCount ?? "0");
    const totalVideos = Number(stats.channel.statistics.videoCount ?? "0");
    const watchVelocity =
      totalVideos > 0 ? Math.round(totalViews / totalVideos) : 0;
    const highVelocity = watchVelocity >= 5000;

    return [
      {
        label: "Release cadence",
        detail: cadence ?? "Insufficient data",
      },
      {
        label: "Avg. views per video",
        detail: `${formatNumber(String(watchVelocity), false)} views`,
      },
      {
        label: "Automation focus",
        detail: highVelocity
          ? "Double down on editing templates & CTAs"
          : "Prioritize thumbnail/title testing",
      },
      {
        label: "Subscribers hidden?",
        detail: stats.channel.statistics.hiddenSubscriberCount ? "Yes" : "No",
      },
    ];
  }, [cadence, stats]);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/10 backdrop-blur">
      <header className="flex flex-col gap-3 border-b border-white/10 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-white">
            Channel sync & health
          </h2>
          {lastSync ? (
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-300">
              Synced {new Date(lastSync).toLocaleString()}
            </span>
          ) : (
            <span className="text-xs uppercase tracking-widest text-slate-400">
              Awaiting first sync
            </span>
          )}
        </div>
        <p className="max-w-2xl text-sm text-slate-300">
          Connect read-only credentials to pull live stats, power automations,
          and benchmark your production throughput.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-black/40 p-4 md:grid-cols-[1.2fr,1fr,auto]"
      >
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          API key
          <input
            value={form.apiKey}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, apiKey: event.target.value }))
            }
            placeholder="AIza..."
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
            required
          />
        </label>
        <label className="flex flex-col gap-2 text-xs uppercase tracking-widest text-slate-400">
          Channel ID
          <input
            value={form.channelId}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, channelId: event.target.value }))
            }
            placeholder="UC-l8dZ..."
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/40"
            required
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="self-end rounded-xl bg-emerald-400 px-5 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Syncing..." : "Sync channel"}
        </button>
      </form>

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/20 px-4 py-3 text-sm text-rose-100">
          {error}
        </p>
      ) : null}

      {stats ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr,1fr]">
          <article className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-black/30 p-6">
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex-1">
                <h3 className="text-2xl font-semibold text-white">
                  {stats.channel.snippet.title}
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  {stats.channel.snippet.description || "No channel description"}
                </p>
              </div>
            </div>
            <dl className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <dt className="text-xs uppercase tracking-widest text-slate-400">
                  Subscribers
                </dt>
                <dd className="mt-2 text-2xl font-semibold text-white">
                  {stats.channel.statistics.hiddenSubscriberCount
                    ? "Hidden"
                    : formatNumber(stats.channel.statistics.subscriberCount)}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <dt className="text-xs uppercase tracking-widest text-slate-400">
                  Total views
                </dt>
                <dd className="mt-2 text-2xl font-semibold text-white">
                  {formatNumber(stats.channel.statistics.viewCount)}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <dt className="text-xs uppercase tracking-widest text-slate-400">
                  Uploads
                </dt>
                <dd className="mt-2 text-2xl font-semibold text-white">
                  {formatNumber(stats.channel.statistics.videoCount)}
                </dd>
              </div>
            </dl>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-widest text-slate-200">
                Automation cues
              </h4>
              <ul className="mt-3 grid gap-3 text-sm text-slate-200 sm:grid-cols-2">
                {automationSignals.map((item) => (
                  <li
                    key={item.label}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      {item.label}
                    </p>
                    <p className="mt-1 text-sm text-white">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-black/30 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                Latest uploads
              </h3>
              {cadence ? (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
                  {cadence} cadence
                </span>
              ) : null}
            </div>
            {stats.uploads?.length ? (
              <ul className="flex flex-col gap-3">
                {stats.uploads.slice(0, 6).map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <p className="font-medium text-white">
                      {item.snippet.title}
                    </p>
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      {new Date(item.snippet.publishedAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed border-white/10 bg-black/20 px-4 py-6 text-sm text-slate-300">
                No uploads found for this channel yet.
              </p>
            )}
          </article>
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-white/10 bg-black/30 p-10 text-sm text-slate-300">
          Sync your channel to unlock automation recommendations, playlist pull,
          and production pacing.
        </div>
      )}
    </section>
  );
}
