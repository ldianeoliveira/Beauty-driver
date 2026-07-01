"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { createPayment } from "@/lib/repositories/commissions";

export interface ActionState {
  error?: string;
  success?: boolean;
}

const paymentSchema = z.object({
  salonId: z.string().min(1),
  periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  amount: z.coerce.number().positive("Valor inválido"),
  notes: z.string().optional(),
});

export async function createPaymentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const parsed = paymentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  createPayment(parsed.data);
  revalidatePath("/admin/reports");
  return { success: true };
}
