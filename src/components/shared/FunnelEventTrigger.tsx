"use client";

import { useEffect } from "react";
import { trackClientFunnelEvent } from "@/lib/analytics/client";
import type { BrandId } from "@/types/order";

export function FunnelEventTrigger({
  brand,
  event,
}: {
  brand: BrandId;
  event: "landing_view" | "wizard_start";
}) {
  useEffect(() => {
    trackClientFunnelEvent({
      brand,
      event,
      dedupeKey: `${event}_${brand}`,
    });
  }, [brand, event]);

  return null;
}
