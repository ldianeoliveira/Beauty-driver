"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { requireSalon } from "@/lib/session";
import { getAvailableStartTimes } from "@/lib/repositories/availability";
import {
  BookingConflictError,
  cancelAppointment,
  getAppointmentById,
  createAppointment,
} from "@/lib/repositories/appointments";
import { getServiceById } from "@/lib/repositories/services";
import { getSalonById } from "@/lib/repositories/salons";
import { toMinutes, toTimeString } from "@/lib/time";
import { sendAppointmentBookedEmail, sendAppointmentCancelledEmail } from "@/lib/email";

export interface ActionState {
  error?: string;
  success?: boolean;
}

export async function getAvailableStartTimesAction(
  serviceId: string,
  date: string
): Promise<string[]> {
  const session = await auth();
  if (!session?.user) return [];

  const service = getServiceById(serviceId);
  if (!service) return [];

  return getAvailableStartTimes(date, service.durationMinutes);
}

const bookSchema = z.object({
  serviceId: z.string().min(1, "Selecione um serviço"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Selecione um horário"),
  clientName: z.string().min(2, "Informe o nome do cliente"),
  clientPhone: z.string().optional(),
  notes: z.string().optional(),
});

export async function bookAppointmentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireSalon();
  const parsed = bookSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const service = getServiceById(parsed.data.serviceId);
  if (!service || !service.active) {
    return { error: "Serviço inválido" };
  }

  const salon = getSalonById(user.salonId);
  if (!salon || !salon.active) {
    return { error: "Salão inativo" };
  }

  const endTime = toTimeString(toMinutes(parsed.data.startTime) + service.durationMinutes);

  try {
    const appointment = createAppointment({
      salonId: salon.id,
      serviceId: service.id,
      clientName: parsed.data.clientName,
      clientPhone: parsed.data.clientPhone,
      date: parsed.data.date,
      startTime: parsed.data.startTime,
      endTime,
      price: service.price,
      commissionPercent: salon.commissionPercent,
      notes: parsed.data.notes,
    });

    await sendAppointmentBookedEmail({
      salonName: salon.name,
      serviceName: service.name,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      clientName: appointment.clientName,
    });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return { error: err.message };
    }
    return { error: err instanceof Error ? err.message : "Erro ao criar agendamento" };
  }

  revalidatePath("/salon/book");
  revalidatePath("/salon/appointments");
  revalidatePath("/admin/appointments");
  return { success: true };
}

export async function cancelAppointmentAction(id: string): Promise<void> {
  const session = await auth();
  if (!session?.user) throw new Error("Não autorizado");

  const appointment = getAppointmentById(id);
  if (!appointment) throw new Error("Agendamento não encontrado");

  if (session.user.role === "SALON" && appointment.salonId !== session.user.salonId) {
    throw new Error("Não autorizado");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "SALON") {
    throw new Error("Não autorizado");
  }

  cancelAppointment(id, session.user.id);

  const salon = getSalonById(appointment.salonId);
  const service = getServiceById(appointment.serviceId);
  if (salon && service) {
    await sendAppointmentCancelledEmail({
      salonName: salon.name,
      serviceName: service.name,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      clientName: appointment.clientName,
    });
  }

  revalidatePath("/salon/appointments");
  revalidatePath("/admin/appointments");
}
