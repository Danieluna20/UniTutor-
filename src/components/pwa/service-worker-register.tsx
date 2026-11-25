"use client";

import { useEffect } from "react";

/**
 * Registra el service worker solo en producción: en desarrollo la caché
 * del navegador estorbaría la recarga en caliente.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Sin service worker la app sigue funcionando; solo se pierde la página sin conexión.
    });
  }, []);

  return null;
}
