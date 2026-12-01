import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { BrandId } from "@/types/order";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function isLiveMode(): boolean {
  return process.env.APP_MODE === "live";
}

export function getAppUrl(brand?: BrandId): string {
  if (brand === "pawbridge" && process.env.NEXT_PUBLIC_PAWBRIDGE_URL) {
    return process.env.NEXT_PUBLIC_PAWBRIDGE_URL.replace(/\/$/, "");
  }
  if (brand === "auradeck" && process.env.NEXT_PUBLIC_AURADECK_URL) {
    return process.env.NEXT_PUBLIC_AURADECK_URL.replace(/\/$/, "");
  }
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
