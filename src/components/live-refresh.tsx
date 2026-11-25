"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

type Watch = { table: "notifications" | "offers" | "sessions" | "session_participants" | "requests"; filter?: string };

/**
 * Escucha cambios en Supabase Realtime y vuelve a pedir la página al
 * servidor (router.refresh) para mostrar alertas, ofertas o cambios de la
 * sesión sin recargar. Realtime respeta RLS: solo llegan filas visibles.
 */
export function LiveRefresh({ channel, watch }: { channel: string; watch: Watch[] }) {
  const router = useRouter();
  const key = JSON.stringify(watch);

  useEffect(() => {
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 300);
    };
    let subscription = supabase.channel(channel);
    for (const { table, filter } of JSON.parse(key) as Watch[]) {
      subscription = subscription.on("postgres_changes", { event: "*", schema: "public", table, filter }, refresh);
    }
    subscription.subscribe();
    return () => {
      clearTimeout(timer);
      supabase.removeChannel(subscription);
    };
  }, [channel, key, router]);

  return null;
}
