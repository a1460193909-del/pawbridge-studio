"use client";

import { CLEAN_MODE_STORAGE_KEY, parseCleanModeParam } from "@/lib/clean-mode";
import type { BrandId } from "@/types/order";

const SESSION_STORAGE_KEY = "echo_oracle_session_id";
const UTM_STORAGE_KEY = "echo_oracle_utm";

export interface ClientFunnelSession {
  sessionId: string;
  source: string;
  campaign: string;
}

function inferSourceFromReferrer(referrer: string): string {
  const lower = referrer.toLowerCase();
  if (!lower) return "direct";
  if (lower.includes("instagram.com") || lower.includes("l.instagram.com")) {
    return "instagram";
  }
  if (lower.includes("tiktok.com")) return "tiktok";
  if (lower.includes("pinterest.")) return "pinterest";
  if (lower.includes("facebook.com") || lower.includes("fb.com")) {
    return "facebook";
  }
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    return "youtube";
  }
  if (lower.includes("reddit.com")) return "reddit";
  return "direct";
}

function isCleanStudioActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const param = new URLSearchParams(window.location.search).get("clean");
    const parsed = parseCleanModeParam(param);
    if (parsed === true) return true;
    if (parsed === false) return false;
    return window.sessionStorage.getItem(CLEAN_MODE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function getOrCreateFunnelSession(): ClientFunnelSession {
  if (typeof window === "undefined") {
    return { sessionId: "ssr-session", source: "direct", campaign: "" };
  }

  let sessionId = "";
  try {
    sessionId = window.sessionStorage.getItem(SESSION_STORAGE_KEY) || "";
    if (!sessionId) {
      sessionId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }
  } catch {
    sessionId = `sess_${Date.now()}`;
  }

  let source = "direct";
  let campaign = "";
  try {
    const storedRaw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (storedRaw) {
      const parsed = JSON.parse(storedRaw) as {
        source?: string;
        campaign?: string;
      };
      if (parsed.source) source = parsed.source;
      if (parsed.campaign) campaign = parsed.campaign;
    }

    const params = new URLSearchParams(window.location.search);
    const utmSource =
      params.get("utm_source") || params.get("src") || params.get("ref");
    const utmCampaign = params.get("utm_campaign") || params.get("c");

    if (utmSource && utmSource.trim()) {
      source = utmSource.trim().toLowerCase().slice(0, 32);
    } else if (source === "direct" && document.referrer) {
      source = inferSourceFromReferrer(document.referrer);
    }

    if (utmCampaign && utmCampaign.trim()) {
      campaign = utmCampaign.trim().slice(0, 80);
    }

    window.sessionStorage.setItem(
      UTM_STORAGE_KEY,
      JSON.stringify({ source, campaign })
    );
  } catch {
    // ignore storage errors
  }

  return { sessionId, source, campaign };
}

export function trackClientFunnelEvent(params: {
  brand: BrandId;
  event: "landing_view" | "wizard_start" | "wizard_step2" | "poster_exported";
  orderId?: string;
  dedupeKey?: string;
}): void {
  if (typeof window === "undefined") return;
  if (isCleanStudioActive()) return;

  if (params.dedupeKey) {
    try {
      const markerKey = `echo_oracle_evt_${params.dedupeKey}`;
      if (window.sessionStorage.getItem(markerKey) === "1") return;
      window.sessionStorage.setItem(markerKey, "1");
    } catch {
      // ignore storage errors
    }
  }

  const session = getOrCreateFunnelSession();

  void fetch("/api/analytics/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      brand: params.brand,
      event: params.event,
      sessionId: session.sessionId,
      source: session.source,
      campaign: session.campaign,
      ...(params.orderId ? { orderId: params.orderId } : {}),
    }),
  }).catch(() => {
    // non-blocking telemetry
  });
}
