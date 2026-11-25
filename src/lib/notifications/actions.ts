"use server";

import { requireUser } from "@/lib/actions-common";

/** Marca como leídos todos los avisos del usuario. */
export async function markAllNotificationsRead() {
  const { supabase, userId } = await requireUser();
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
}
