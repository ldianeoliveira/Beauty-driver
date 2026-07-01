"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import {
  createException,
  createWeeklySlot,
  deleteException,
  deleteWeeklySlot,
} from "@/lib/repositories/availability";

export interface ActionState {
  error?: string;
  success?: boolean;
}

const weeklySlotSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido"),
});

export async function createWeeklySlotAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const parsed = weeklySlotSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    createWeeklySlot(parsed.data);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erro ao criar horário" };
  }

  revalidatePath("/admin/availability");
  return { success: true };
}

export async function deleteWeeklySlotAction(id: string): Promise<void> {
  await requireAdmin();
  deleteWeeklySlot(id);
  revalidatePath("/admin/availability");
}

const exceptionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  type: z.enum(["BLOCK_DAY", "BLOCK_RANGE", "EXTRA_RANGE"]),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  reason: z.string().optional(),
});

export async function createExceptionAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData);
  const parsed = exceptionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    createException(parsed.data);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erro ao criar exceção" };
  }

  revalidatePath("/admin/availability");
  return { success: true };
}

export async function deleteExceptionAction(id: string): Promise<void> {
  await requireAdmin();
  deleteException(id);
  revalidatePath("/admin/availability");
}
