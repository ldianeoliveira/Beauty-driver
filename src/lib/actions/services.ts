"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { createService, setServiceActive, updateService } from "@/lib/repositories/services";

export interface ActionState {
  error?: string;
  success?: boolean;
}

const serviceSchema = z.object({
  name: z.string().min(2, "Informe o nome do serviço"),
  description: z.string().optional(),
  durationMinutes: z.coerce.number().int().positive("Duração inválida"),
  price: z.coerce.number().positive("Preço inválido"),
});

export async function createServiceAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const parsed = serviceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  createService(parsed.data);
  revalidatePath("/admin/services");
  return { success: true };
}

export async function updateServiceAction(id: string, formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = serviceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  updateService(id, parsed.data);
  revalidatePath("/admin/services");
}

export async function toggleServiceActiveAction(id: string, active: boolean): Promise<void> {
  await requireAdmin();
  setServiceActive(id, active);
  revalidatePath("/admin/services");
}
