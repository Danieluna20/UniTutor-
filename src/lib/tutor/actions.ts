"use server";

import { redirect } from "next/navigation";
import { dbErrorMessage, requireUser } from "@/lib/actions-common";
import type { FormState } from "@/lib/forms/form-state";
import { rateSchema } from "./validation";

/** El tutor acepta la solicitud fijando su tarifa por hora (crea la oferta). */
export async function makeOffer(requestId: string, rate: number): Promise<FormState> {
  const parsed = rateSchema.safeParse(rate);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };

  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("make_offer", { p_request_id: requestId, p_hourly_rate: parsed.data });
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect(`/inicio/tutor/solicitudes/${requestId}?enviada=1`);
}

export async function withdrawOffer(requestId: string, offerId: string): Promise<FormState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("withdraw_offer", { p_offer_id: offerId });
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect(`/inicio/tutor/solicitudes/${requestId}`);
}
