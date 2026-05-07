import { useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";

const ADMIN_EMAIL = "ADMIN_EMAIL_PLACEHOLDER"; // Replace with actual admin email
const ALERT_THRESHOLD_MULTIPLIER = 1.5; // Trigger email when stock <= 1.5x the low_stock_threshold

export default function LowStockEmailAlert({ products }) {
  const alertSentRef = useRef(false);

  useEffect(() => {
    if (alertSentRef.current || !products || products.length === 0) return;
    if (ADMIN_EMAIL === "ADMIN_EMAIL_PLACEHOLDER") return; // Skip until email is configured

    const mediumLowProducts = products.filter((p) => {
      if (p.status !== "active") return false;
      const threshold = p.low_stock_threshold || 10;
      const alertLevel = Math.ceil(threshold * ALERT_THRESHOLD_MULTIPLIER);
      return p.current_stock > 0 && p.current_stock <= alertLevel;
    });

    if (mediumLowProducts.length === 0) return;

    alertSentRef.current = true;

    const productList = mediumLowProducts
      .map((p) => `- ${p.name} (SKU: ${p.sku}): ${p.current_stock} units remaining (threshold: ${p.low_stock_threshold || 10})`)
      .join("\n");

    base44.integrations.Core.SendEmail({
      to: ADMIN_EMAIL,
      subject: `⚠️ SockVault: ${mediumLowProducts.length} Product(s) Running Low on Stock`,
      body: `Hi Admin Team,\n\nThe following products are approaching low stock levels and may need restocking soon:\n\n${productList}\n\nPlease log in to SockVault to review and take action.\n\nThis is an automated alert from SockVault.`,
    });
  }, [products]);

  return null;
}