import { db } from "@/lib/db";
import { newId } from "@/lib/id";
import { isRangeAvailable } from "@/lib/repositories/availability";
import { toMinutes } from "@/lib/time";
import type { Appointment, AppointmentStatus, AppointmentWithDetails } from "@/lib/types";

interface AppointmentRow {
  id: string;
  salon_id: string;
  service_id: string;
  client_name: string;
  client_phone: string | null;
  date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  price: number;
  commission_percent: number;
  commission_amount: number;
  notes: string | null;
  created_at: string;
  cancelled_at: string | null;
  cancelled_by: string | null;
}

function mapAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    salonId: row.salon_id,
    serviceId: row.service_id,
    clientName: row.client_name,
    clientPhone: row.client_phone,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
    price: row.price,
    commissionPercent: row.commission_percent,
    commissionAmount: row.commission_amount,
    notes: row.notes,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at,
    cancelledBy: row.cancelled_by,
  };
}

export class BookingConflictError extends Error {
  constructor() {
    super("Este horário acabou de ser reservado. Escolha outro horário.");
    this.name = "BookingConflictError";
  }
}

export function createAppointment(input: {
  salonId: string;
  serviceId: string;
  clientName: string;
  clientPhone?: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  commissionPercent: number;
  notes?: string;
}): Appointment {
  if (toMinutes(input.startTime) >= toMinutes(input.endTime)) {
    throw new Error("Horário inválido");
  }

  const id = newId();
  const commissionAmount = Math.round(input.price * (input.commissionPercent / 100) * 100) / 100;

  db.exec("BEGIN IMMEDIATE");
  try {
    if (!isRangeAvailable(input.date, { startTime: input.startTime, endTime: input.endTime })) {
      throw new BookingConflictError();
    }
    db.prepare(
      `INSERT INTO appointments
        (id, salon_id, service_id, client_name, client_phone, date, start_time, end_time, status, price, commission_percent, commission_amount, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?, ?, ?)`
    ).run(
      id,
      input.salonId,
      input.serviceId,
      input.clientName,
      input.clientPhone ?? null,
      input.date,
      input.startTime,
      input.endTime,
      input.price,
      input.commissionPercent,
      commissionAmount,
      input.notes ?? null
    );
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return getAppointmentById(id)!;
}

export function getAppointmentById(id: string): Appointment | undefined {
  const row = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id) as unknown as
    | AppointmentRow
    | undefined;
  return row ? mapAppointment(row) : undefined;
}

export function listAppointments(filters: {
  salonId?: string;
  from?: string;
  to?: string;
  status?: AppointmentStatus;
} = {}): AppointmentWithDetails[] {
  const clauses: string[] = [];
  const params: string[] = [];

  if (filters.salonId) {
    clauses.push("a.salon_id = ?");
    params.push(filters.salonId);
  }
  if (filters.from) {
    clauses.push("a.date >= ?");
    params.push(filters.from);
  }
  if (filters.to) {
    clauses.push("a.date <= ?");
    params.push(filters.to);
  }
  if (filters.status) {
    clauses.push("a.status = ?");
    params.push(filters.status);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT a.*, s.name as salon_name, sv.name as service_name
       FROM appointments a
       JOIN salons s ON s.id = a.salon_id
       JOIN services sv ON sv.id = a.service_id
       ${where}
       ORDER BY a.date, a.start_time`
    )
    .all(...params) as unknown as (AppointmentRow & { salon_name: string; service_name: string })[];

  return rows.map((row) => ({
    ...mapAppointment(row),
    salonName: row.salon_name,
    serviceName: row.service_name,
  }));
}

export function cancelAppointment(id: string, cancelledBy: string): void {
  const appointment = getAppointmentById(id);
  if (!appointment) throw new Error("Agendamento não encontrado");
  if (appointment.status !== "CONFIRMED") throw new Error("Este agendamento não pode ser cancelado");

  db.prepare(
    `UPDATE appointments SET status = 'CANCELLED', cancelled_at = datetime('now'), cancelled_by = ? WHERE id = ?`
  ).run(cancelledBy, id);
}

export function markCompleted(id: string): void {
  db.prepare(`UPDATE appointments SET status = 'COMPLETED' WHERE id = ? AND status = 'CONFIRMED'`).run(
    id
  );
}
