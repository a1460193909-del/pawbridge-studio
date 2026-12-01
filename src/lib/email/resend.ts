import { Resend } from "resend";
import { COMPLIANCE_DISCLAIMER, getBrandConfig } from "@/config/brands";
import type { OrderRecord } from "@/types/order";
import { getAppUrl, isLiveMode } from "@/lib/utils";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildDeliveryEmailHtml(order: OrderRecord, deliveryUrl: string): string {
  const brand = getBrandConfig(order.brand);
  const isDark = brand.theme === "dark";
  const bg = isDark ? "#0B0A12" : "#FAF7F2";
  const cardBg = isDark ? "#151322" : "#FFFFFF";
  const textColor = isDark ? "#F4ECD8" : "#2B2520";
  const accent = isDark ? "#D4AF37" : "#C89B6E";
  const muted = isDark ? "#A9A1B8" : "#6F645B";

  const subjectLine =
    order.inputPayload.brand === "pawbridge"
      ? `${order.inputPayload.petName}'s Rainbow Bridge Vault Is Ready`
      : `${order.cardTitle || "Your Custom Oracle Card"} Is Ready`;

  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:${bg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:${textColor};">
    <div style="max-width:520px;margin:0 auto;background:${cardBg};border-radius:20px;padding:32px;border:1px solid ${accent}33;">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${accent};font-weight:600;">
        ${escapeHtml(brand.name)}
      </p>
      <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:26px;line-height:1.25;color:${textColor};">
        ${escapeHtml(subjectLine)}
      </h1>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:${muted};">
        ${escapeHtml(order.previewExcerpt)}
      </p>
      <div style="margin:24px 0;">
        <a href="${escapeHtml(deliveryUrl)}" style="display:inline-block;padding:14px 26px;background:${accent};color:${isDark ? "#0B0A12" : "#FFFFFF"};text-decoration:none;border-radius:999px;font-weight:600;font-size:15px;">
          Open Your HD Keepsake Vault →
        </a>
      </div>
      <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:${muted};">
        Your vault contains all ${order.hdAssets.length} watermark-free HD artworks, your complete message, and our 1-tap Instagram Story poster maker.
      </p>
      <p style="margin:0 0 24px;font-size:12px;line-height:1.6;color:${muted};">
        Privacy reminder: For your peace of mind, your photos and generated artworks are automatically deleted from our servers after 7 days. Please save your favorites to your device.
      </p>
      <hr style="border:none;border-top:1px solid ${accent}22;margin:20px 0;" />
      <p style="margin:0;font-size:11px;line-height:1.5;color:${muted};">
        ${escapeHtml(COMPLIANCE_DISCLAIMER)}
      </p>
    </div>
  </body>
</html>`;
}

export async function sendDeliveryEmail(
  order: OrderRecord
): Promise<{ ok: boolean; mode: "live" | "mock"; id?: string }> {
  if (!order.customerEmail) {
    return { ok: false, mode: isLiveMode() ? "live" : "mock" };
  }

  const brand = getBrandConfig(order.brand);
  const deliveryUrl = `${getAppUrl(order.brand)}/order/${order.id}`;
  const subject =
    order.inputPayload.brand === "pawbridge"
      ? `Your PawBridge portraits & letter from ${order.inputPayload.petName}`
      : `Your AuraDeck card: ${order.cardTitle || "Custom Oracle Reading"}`;

  if (!isLiveMode() || !process.env.RESEND_API_KEY) {
    console.info(
      `[email:mock] Would send "${subject}" to ${order.customerEmail} -> ${deliveryUrl}`
    );
    return { ok: true, mode: "mock", id: `mock-email-${order.id}` };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const brandFrom =
      order.brand === "pawbridge"
        ? process.env.RESEND_FROM_EMAIL_PAWBRIDGE
        : process.env.RESEND_FROM_EMAIL_AURADECK;
    const from =
      brandFrom ||
      process.env.RESEND_FROM_EMAIL ||
      `${brand.name} <onboarding@resend.dev>`;

    const result = await resend.emails.send({
      from,
      to: order.customerEmail,
      subject,
      html: buildDeliveryEmailHtml(order, deliveryUrl),
    });

    return { ok: true, mode: "live", id: result.data?.id };
  } catch (err) {
    console.error("[email:resend] Delivery email failed:", err);
    return { ok: false, mode: "live" };
  }
}
