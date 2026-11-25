"use client";

import { useEffect } from "react";
import { markAllNotificationsRead } from "@/lib/notifications/actions";

/** Al abrir la lista, marca los avisos como leídos (la campana queda en 0). */
export function MarkRead({ unread }: { unread: number }) {
  useEffect(() => {
    if (unread > 0) void markAllNotificationsRead();
  }, [unread]);
  return null;
}
