"use client";

import { useEffect } from "react";
import { fetchShopSettings } from "@/lib/db";

/**
 * Pulls shop settings (announcement, coupons, price/stock overrides) from
 * Firestore into the local cache the storefront already reads, so admin
 * edits show up for every visitor, not just the admin's browser.
 */
export default function DbSync() {
  useEffect(() => {
    let live = true;
    fetchShopSettings().then((settings) => {
      if (!live || !settings) return;
      try {
        if (settings.announcement != null) {
          if (settings.announcement.trim()) {
            localStorage.setItem("glowify-announcement", settings.announcement.trim());
          } else {
            localStorage.removeItem("glowify-announcement");
          }
        }
        if (settings.coupons) {
          localStorage.setItem("glowify-custom-coupons", JSON.stringify(settings.coupons));
        }
        if (settings.overrides) {
          localStorage.setItem("glowify-product-overrides", JSON.stringify(settings.overrides));
        }
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new Event("glowify-db-sync"));
      } catch {
        // Cache unavailable — the bundled catalog still renders.
      }
    });
    return () => { live = false; };
  }, []);
  return null;
}
