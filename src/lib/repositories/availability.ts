import { db } from "@/lib/db";
import { newId } from "@/lib/id";
import { generateStartTimes, mergeRanges, subtractRanges, toMinutes } from "@/lib/time";
import type { AvailabilityException, ExceptionType, TimeRange, WeeklySlot } from "@/lib/types";

interface WeeklySlotRow {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  active: number;
  created_at: string;
}

interface ExceptionRow {
  id: string;
  date: string;
  type: ExceptionType;
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
  created_at: string;
}

function mapSlot(row: WeeklySlotRow): WeeklySlot {
  return {
    id: row.id,
    dayOfWeek: row.day_of_week,
    startTime: row.start_time,
    endTime: row.end_time,
    active: row.active === 1,
    createdAt: row.created_at,
  };
}

function mapException(row: ExceptionRow): AvailabilityException {
  return {
    id: row.id,
    date: row.date,
    type: row.type,
    startTime: row.start_time,
    endTime: row.end_time,
    reason: row.reason,
    createdAt: row.created_at,
  };
}

export function listWeeklySlots(): WeeklySlot[] {
  const rows = db
    .prepare("SELECT * FROM availability_slots ORDER BY day_of_week, start_time")
    .all() as unknown as WeeklySlotRow[];
  return rows.map(mapSlot);
}

export function createWeeklySlot(input: {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}): WeeklySlot {
  if (toMinutes(input.startTime) >= toMinutes(input.endTime)) {
    throw new Error("O horário de início deve ser antes do horário de término");
  }
  const id = newId();
  db.prepare(
    `INSERT INTO availability_slots (id, day_of_week, start_time, end_time, active)
     VALUES (?, ?, ?, ?, 1)`
  ).run(id, input.dayOfWeek, input.startTime, input.endTime);
  return mapSlot(
    db.prepare("SELECT * FROM availability_slots WHERE id = ?").get(id) as unknown as WeeklySlotRow
  );
}

export function deleteWeeklySlot(id: string): void {
  db.prepare("DELETE FROM availability_slots WHERE id = ?").run(id);
}

export function listExceptions(fromDate: string, toDate: string): AvailabilityException[] {
  const rows = db
    .prepare(
      "SELECT * FROM availability_exceptions WHERE date BETWEEN ? AND ? ORDER BY date, start_time"
    )
    .all(fromDate, toDate) as unknown as ExceptionRow[];
  return rows.map(mapException);
}

export function createException(input: {
  date: string;
  type: ExceptionType;
  startTime?: string;
  endTime?: string;
  reason?: string;
}): AvailabilityException {
  if (input.type !== "BLOCK_DAY" && (!input.startTime || !input.endTime)) {
    throw new Error("Horário de início e término são obrigatórios para este tipo de exceção");
  }
  const id = newId();
  db.prepare(
    `INSERT INTO availability_exceptions (id, date, type, start_time, end_time, reason)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, input.date, input.type, input.startTime ?? null, input.endTime ?? null, input.reason ?? null);
  return mapException(
    db.prepare("SELECT * FROM availability_exceptions WHERE id = ?").get(id) as unknown as ExceptionRow
  );
}

export function deleteException(id: string): void {
  db.prepare("DELETE FROM availability_exceptions WHERE id = ?").run(id);
}

/** Computes the open time ranges for a given date, applying the weekly template and that date's exceptions. */
export function getOpenRangesForDate(date: string): TimeRange[] {
  const dayOfWeek = new Date(`${date}T00:00:00`).getDay();
  const weeklyRows = db
    .prepare(
      "SELECT start_time, end_time FROM availability_slots WHERE day_of_week = ? AND active = 1"
    )
    .all(dayOfWeek) as unknown as { start_time: string; end_time: string }[];
  const weeklyRanges: TimeRange[] = weeklyRows.map((r) => ({
    startTime: r.start_time,
    endTime: r.end_time,
  }));

  const exceptions = db
    .prepare("SELECT * FROM availability_exceptions WHERE date = ?")
    .all(date) as unknown as ExceptionRow[];

  if (exceptions.some((e) => e.type === "BLOCK_DAY")) {
    return [];
  }

  const blockRanges: TimeRange[] = exceptions
    .filter((e) => e.type === "BLOCK_RANGE")
    .map((e) => ({ startTime: e.start_time!, endTime: e.end_time! }));

  const extraRanges: TimeRange[] = exceptions
    .filter((e) => e.type === "EXTRA_RANGE")
    .map((e) => ({ startTime: e.start_time!, endTime: e.end_time! }));

  const withExtras = mergeRanges([...weeklyRanges, ...extraRanges]);
  return subtractRanges(withExtras, blockRanges);
}

/** Returns bookable start times for a date given a service duration, excluding times already taken by confirmed appointments. */
export function getAvailableStartTimes(
  date: string,
  durationMinutes: number,
  options: { excludeAppointmentId?: string } = {}
): string[] {
  const openRanges = getOpenRangesForDate(date);
  if (openRanges.length === 0) return [];

  const busyRows = db
    .prepare(
      `SELECT start_time, end_time FROM appointments
       WHERE date = ? AND status = 'CONFIRMED' AND id != ?`
    )
    .all(date, options.excludeAppointmentId ?? "") as unknown as { start_time: string; end_time: string }[];

  const busyRanges: TimeRange[] = busyRows.map((r) => ({
    startTime: r.start_time,
    endTime: r.end_time,
  }));

  const freeRanges = subtractRanges(openRanges, busyRanges);
  return generateStartTimes(freeRanges, durationMinutes);
}

/** Checks whether a specific start/end time is fully free on the given date (used right before booking). */
export function isRangeAvailable(
  date: string,
  range: TimeRange,
  options: { excludeAppointmentId?: string } = {}
): boolean {
  const openRanges = getOpenRangesForDate(date);
  const fitsInOpenRange = openRanges.some(
    (open) => toMinutes(open.startTime) <= toMinutes(range.startTime) && toMinutes(open.endTime) >= toMinutes(range.endTime)
  );
  if (!fitsInOpenRange) return false;

  const busyRows = db
    .prepare(
      `SELECT start_time, end_time FROM appointments
       WHERE date = ? AND status = 'CONFIRMED' AND id != ?`
    )
    .all(date, options.excludeAppointmentId ?? "") as unknown as { start_time: string; end_time: string }[];

  return !busyRows.some((b) =>
    toMinutes(range.startTime) < toMinutes(b.end_time) && toMinutes(b.start_time) < toMinutes(range.endTime)
  );
}
