"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Check,
  Copy,
  KeyRound,
  RefreshCw,
  Trophy,
} from "lucide-react";
import type { BrandFunnelMetrics, FunnelSummaryResponse } from "@/types/analytics";

const ADMIN_KEY_STORAGE = "echo_oracle_admin_analytics_key";

function formatUsd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function calcRpm(revenueCents: number, viewsRaw: string): number | null {
  const views = Number(viewsRaw);
  if (!Number.isFinite(views) || views <= 0) return null;
  return ((revenueCents / 100) / views) * 1000;
}

function FunnelCard({ metrics }: { metrics: BrandFunnelMetrics }) {
  const isPaw = metrics.brand === "pawbridge";
  const accentText = isPaw ? "text-amber-300" : "text-yellow-300";
  const accentBorder = isPaw ? "border-amber-500/30" : "border-yellow-500/30";
  const previewPass = metrics.previewCompletionRate >= 35;

  const stages = [
    { label: "Landing Views", value: metrics.landingViews },
    {
      label: "Wizard Starts",
      value: metrics.wizardStarts,
      sub: `${metrics.landingToWizardRate}% of landing`,
    },
    { label: "Step 2 Personalize", value: metrics.wizardStep2 },
    {
      label: "Free Previews Ready",
      value: metrics.previewsGenerated,
      sub: `${metrics.previewCompletionRate}% of wizard`,
      highlight: true,
    },
    {
      label: "Checkouts Started",
      value: metrics.checkoutsStarted,
      sub: `${metrics.previewToCheckoutRate}% of previews`,
    },
    {
      label: "Paid Unlocks",
      value: metrics.ordersPaid,
      sub: `${metrics.checkoutToPaidRate}% checkout win`,
    },
    { label: "1080×1920 Posters Saved", value: metrics.postersExported },
  ];

  return (
    <section
      className={`rounded-3xl border ${accentBorder} bg-slate-900/80 p-5 shadow-xl`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">
            {isPaw ? "Track A · Pet Memorial" : "Track B · Oracle Deck"}
          </span>
          <h2 className={`mt-0.5 text-2xl font-bold ${accentText}`}>
            {isPaw ? "PawBridge" : "AuraDeck"}
          </h2>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-400">Net Revenue</p>
          <p className="text-2xl font-bold text-white">
            {formatUsd(metrics.totalRevenueCents)}
          </p>
          <p className="text-[11px] text-slate-400">
            AOV {formatUsd(metrics.aovCents)} · Overall {metrics.overallConversionRate}%
          </p>
        </div>
      </div>

      {/* Day 7 Preview Threshold Pill */}
      <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 text-xs">
        <span className="text-slate-300">Free Preview Completion (Target ≥ 35%)</span>
        <span
          className={`rounded-full px-2.5 py-0.5 font-semibold ${
            previewPass
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-amber-500/20 text-amber-300"
          }`}
        >
          {metrics.previewCompletionRate}% {previewPass ? "PASS" : "WATCH"}
        </span>
      </div>

      {/* Funnel Steps */}
      <div className="mt-4 space-y-2">
        {stages.map((s) => (
          <div
            key={s.label}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
              s.highlight
                ? "border border-white/15 bg-white/[0.06] font-semibold"
                : "bg-white/[0.02]"
            }`}
          >
            <div>
              <span className="text-slate-200">{s.label}</span>
              {s.sub && (
                <span className="ml-2 text-[11px] text-slate-400">({s.sub})</span>
              )}
            </div>
            <span className="font-mono text-sm font-bold text-white">
              {s.value}
            </span>
          </div>
        ))}
      </div>

      {/* Traffic Sources */}
      <div className="mt-5">
        <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Attribution by Source (utm_source / referrer)
        </h3>
        {metrics.sources.length === 0 ? (
          <p className="rounded-xl bg-white/[0.02] px-3 py-3 text-xs text-slate-500">
            No events recorded in this window yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/10">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-white/[0.04] text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Source</th>
                  <th className="px-2 py-2 text-right font-medium">Views</th>
                  <th className="px-2 py-2 text-right font-medium">Starts</th>
                  <th className="px-2 py-2 text-right font-medium">Previews</th>
                  <th className="px-3 py-2 text-right font-medium">Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {metrics.sources.map((row) => (
                  <tr key={row.source}>
                    <td className="px-3 py-1.5 font-medium">{row.source}</td>
                    <td className="px-2 py-1.5 text-right font-mono">{row.landingViews}</td>
                    <td className="px-2 py-1.5 text-right font-mono">{row.wizardStarts}</td>
                    <td className="px-2 py-1.5 text-right font-mono">{row.previewsGenerated}</td>
                    <td className="px-3 py-1.5 text-right font-mono font-semibold text-emerald-300">
                      {row.ordersPaid}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default function FunnelDashboardPage() {
  const [days, setDays] = useState(7);
  const [summary, setSummary] = useState<FunnelSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Interactive Day 7 social views inputs for RPM calculation
  const [pawViews, setPawViews] = useState("10000");
  const [auraViews, setAuraViews] = useState("10000");
  const [copiedScorecard, setCopiedScorecard] = useState(false);

  const fetchSummary = useCallback(
    async (windowDays: number, providedKey?: string) => {
      setLoading(true);
      setError(null);
      try {
        let key = providedKey;
        if (key === undefined && typeof window !== "undefined") {
          key = window.sessionStorage.getItem(ADMIN_KEY_STORAGE) || "";
        }
        const headers: Record<string, string> = {};
        if (key) {
          headers.Authorization = `Bearer ${key}`;
        }

        const res = await fetch(`/api/analytics/summary?days=${windowDays}`, {
          headers,
          cache: "no-store",
        });

        if (res.status === 401) {
          setNeedsAuth(true);
          setSummary(null);
          return;
        }
        if (!res.ok) {
          throw new Error(`Failed to fetch summary (${res.status})`);
        }
        const json = (await res.json()) as FunnelSummaryResponse;
        setNeedsAuth(false);
        setSummary(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load funnel data");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void fetchSummary(days);
  }, [days, fetchSummary]);

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = adminKey.trim();
    if (!trimmed) return;
    try {
      window.sessionStorage.setItem(ADMIN_KEY_STORAGE, trimmed);
    } catch {
      // ignore storage failures
    }
    void fetchSummary(days, trimmed);
  };

  const pawRpm = summary ? calcRpm(summary.pawbridge.totalRevenueCents, pawViews) : null;
  const auraRpm = summary ? calcRpm(summary.auradeck.totalRevenueCents, auraViews) : null;

  let winnerLabel = "Enter social views above to compare RPM";
  if (pawRpm !== null && auraRpm !== null) {
    if (pawRpm === 0 && auraRpm === 0) {
      winnerLabel = "Awaiting first paid conversions in this window";
    } else if (pawRpm > auraRpm * 1.25) {
      winnerLabel = `PawBridge leads RPM ($${pawRpm.toFixed(2)} vs $${auraRpm.toFixed(2)}) — Allocate 60% Week 2 focus to PawBridge`;
    } else if (auraRpm > pawRpm * 1.25) {
      winnerLabel = `AuraDeck leads RPM ($${auraRpm.toFixed(2)} vs $${pawRpm.toFixed(2)}) — Allocate 60% Week 2 focus to AuraDeck`;
    } else {
      winnerLabel = `Close race ($${pawRpm.toFixed(2)} vs $${auraRpm.toFixed(2)}) — Scale top-hook archetype on both tracks`;
    }
  }

  const handleCopyScorecard = async () => {
    if (!summary) return;
    const p = summary.pawbridge;
    const a = summary.auradeck;
    const md = [
      `## Day ${summary.days} Dual-Track Horse Race Scorecard (${new Date(summary.generatedAt).toLocaleDateString("en-US")})`,
      `| Metric | Target | PawBridge (Track A) | AuraDeck (Track B) |`,
      `| :--- | :---: | :---: | :---: |`,
      `| Organic Views (Input) | — | ${pawViews || "0"} | ${auraViews || "0"} |`,
      `| Landing Views | — | ${p.landingViews} | ${a.landingViews} |`,
      `| Wizard Starts | — | ${p.wizardStarts} | ${a.wizardStarts} |`,
      `| Free Preview Completion | >= 35% | ${p.previewCompletionRate}% | ${a.previewCompletionRate}% |`,
      `| Checkouts Started | — | ${p.checkoutsStarted} | ${a.checkoutsStarted} |`,
      `| Paid Unlocks | — | ${p.ordersPaid} | ${a.ordersPaid} |`,
      `| Net Revenue | — | ${formatUsd(p.totalRevenueCents)} | ${formatUsd(a.totalRevenueCents)} |`,
      `| AOV | — | ${formatUsd(p.aovCents)} | ${formatUsd(a.aovCents)} |`,
      `| Net RPM (per 1K views) | Tie-Breaker | ${pawRpm !== null ? `$${pawRpm.toFixed(2)}` : "—"} | ${auraRpm !== null ? `$${auraRpm.toFixed(2)}` : "—"} |`,
      ``,
      `**Decision:** ${winnerLabel}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(md);
      setCopiedScorecard(true);
      setTimeout(() => setCopiedScorecard(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-dvh bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-300">
              <Activity className="h-3.5 w-3.5" />
              Internal Analytics · Project Echo &amp; Oracle
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Dual-Track Horse Race Scorecard
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Clean studio mode (<code className="text-slate-300">?clean=1</code>) recordings are automatically excluded from metrics.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[1, 7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  days === d
                    ? "bg-white text-slate-950"
                    : "border border-white/15 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {d}D
              </button>
            ))}
            <button
              type="button"
              onClick={() => void fetchSummary(days)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </header>

        {needsAuth && (
          <form
            onSubmit={handleUnlockAdmin}
            className="mx-auto max-w-md rounded-3xl border border-white/15 bg-slate-900 p-6 text-center"
          >
            <KeyRound className="mx-auto mb-3 h-7 w-7 text-amber-300" />
            <h2 className="text-lg font-semibold">Live Mode Authentication Required</h2>
            <p className="mt-1 text-xs text-slate-400">
              Enter your <code className="text-slate-200">ANALYTICS_SECRET</code> (or{" "}
              <code className="text-slate-200">CRON_SECRET</code>) to view live funnel data.
            </p>
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Paste secret key..."
              className="mt-4 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
            <button
              type="submit"
              className="mt-3 w-full rounded-full bg-white py-2.5 text-xs font-semibold text-slate-950 hover:bg-slate-200"
            >
              Unlock Scorecard
            </button>
          </form>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-300">
            {error}
          </div>
        )}

        {summary && (
          <>
            <div className="grid gap-5 md:grid-cols-2">
              <FunnelCard metrics={summary.pawbridge} />
              <FunnelCard metrics={summary.auradeck} />
            </div>

            {/* Day 7 RPM & Winner Calculator */}
            <section className="rounded-3xl border border-indigo-400/25 bg-slate-900/90 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-300" />
                  <div>
                    <h2 className="text-lg font-bold">Day 7 Net RPM &amp; Week 2 Decision</h2>
                    <p className="text-xs text-slate-400">
                      Paste your 7-day organic views (TikTok + IG + Pinterest + FB + Shorts) to calculate RPM.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyScorecard}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
                >
                  {copiedScorecard ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied Markdown
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Scorecard Markdown
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                  <label className="block text-xs font-medium text-amber-300">
                    PawBridge Organic Views ({days}D)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={pawViews}
                    onChange={(e) => setPawViews(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                  <p className="mt-2 text-xs text-slate-300">
                    Net RPM:{" "}
                    <strong className="font-mono text-white">
                      {pawRpm !== null ? `$${pawRpm.toFixed(2)} / 1K views` : "—"}
                    </strong>
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                  <label className="block text-xs font-medium text-yellow-300">
                    AuraDeck Organic Views ({days}D)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={auraViews}
                    onChange={(e) => setAuraViews(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-yellow-400 focus:outline-none"
                  />
                  <p className="mt-2 text-xs text-slate-300">
                    Net RPM:{" "}
                    <strong className="font-mono text-white">
                      {auraRpm !== null ? `$${auraRpm.toFixed(2)} / 1K views` : "—"}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                <span className="font-medium">{winnerLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
