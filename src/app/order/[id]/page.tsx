import { notFound } from "next/navigation";
import { BRAND_CONFIGS } from "@/config/brands";
import { getOrderById, toPublicOrderDTO } from "@/lib/storage/order-store";
import { MobileShell } from "@/components/shared/MobileShell";
import { DeliveryView } from "@/components/delivery/DeliveryView";

export const dynamic = "force-dynamic";

export default async function OrderDeliveryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ unlocked?: string }>;
}) {
  const { id } = await params;
  const resolvedSearch = await searchParams;
  const expectUnlock = resolvedSearch?.unlocked === "1";
  const record = await getOrderById(id);

  if (!record) {
    notFound();
  }

  const dto = toPublicOrderDTO(record);
  const brand = BRAND_CONFIGS[record.brand];

  return (
    <MobileShell brand={record.brand} backHref={`/${record.brand}`} backLabel={brand.name}>
      <DeliveryView initialOrder={dto} brand={brand} expectUnlock={expectUnlock} />
    </MobileShell>
  );
}
