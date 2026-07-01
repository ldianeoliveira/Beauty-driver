"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { createSalon, setSalonActive, updateSalon } from "@/lib/repositories/salons";
import { getUserByEmail } from "@/lib/repositories/users";

export interface ActionState {
  error?: string;
  success?: boolean;
}

const createSalonSchema = z.object({
  name: z.string().min(2, "Informe o nome do salão"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "A senha deve ter ao menos 6 caracteres"),
  phone: z.string().optional(),
  address: z.string().optional(),
  commissionPercent: z.coerce.number().min(0).max(100),
});

export async function createSalonAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const parsed = createSalonSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  if (getUserByEmail(parsed.data.email)) {
    return { error: "Já existe uma conta com este e-mail" };
  }

  createSalon({
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash: bcrypt.hashSync(parsed.data.password, 10),
    phone: parsed.data.phone,
    address: parsed.data.address,
    commissionPercent: parsed.data.commissionPercent,
  });

  revalidatePath("/admin/salons");
  return { success: true };
}

const updateSalonSchema = z.object({
  name: z.string().min(2, "Informe o nome do salão"),
  phone: z.string().optional(),
  address: z.string().optional(),
  commissionPercent: z.coerce.number().min(0).max(100),
});

export async function updateSalonAction(id: string, formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = updateSalonSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  updateSalon(id, parsed.data);
  revalidatePath("/admin/salons");
}

export async function toggleSalonActiveAction(id: string, active: boolean): Promise<void> {
  await requireAdmin();
  setSalonActive(id, active);
  revalidatePath("/admin/salons");
}
