import type { BrandId } from "@/types/order";

/**
 * Extracts a lowercase bare hostname without protocol, port, path, or leading `www.`.
 */
export function normalizeHost(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "";
  let cleaned = raw.trim().toLowerCase();
  if (!cleaned) return "";

  cleaned = cleaned.replace(/^https?:\/\//, "");
  cleaned = cleaned.split("/")[0]?.split("?")[0] ?? "";
  // Take first value if proxy forwards comma-separated hosts
  cleaned = cleaned.split(",")[0]?.trim() ?? "";
  // Strip port (e.g. localhost:3000)
  cleaned = cleaned.replace(/:\d+$/, "");
  cleaned = cleaned.replace(/^www\./, "");
  return cleaned;
}

/**
 * Resolves a request hostname to a specific brand track when dual-domain routing is configured.
 * Returns `null` for localhost, *.vercel.app previews, or unconfigured hosts.
 */
export function resolveBrandForHost(
  host: string | null | undefined,
  config?: {
    pawbridgeUrl?: string;
    auradeckUrl?: string;
  }
): BrandId | null {
  const hostNorm = normalizeHost(host);
  if (!hostNorm) return null;

  const pawHost = normalizeHost(
    config?.pawbridgeUrl ??
      (process.env.NEXT_PUBLIC_PAWBRIDGE_URL || "https://www.pawbridgeart.com")
  );
  const auraHost = normalizeHost(
    config?.auradeckUrl ?? process.env.NEXT_PUBLIC_AURADECK_URL
  );

  if (pawHost && hostNorm === pawHost) return "pawbridge";
  if (auraHost && hostNorm === auraHost) return "auradeck";
  return null;
}
