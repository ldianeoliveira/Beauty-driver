import { db } from "@/lib/db";
import { newId } from "@/lib/id";
import type { CommissionPayment } from "@/lib/types";

interface PaymentRow {
  id: string;
  salon_id: string;
  period_start: string;
  period_end: string;
  amount: number;
  paid_at: string;
  notes: string | null;
}

function mapPayment(row: PaymentRow): CommissionPayment {
  return {
    id: row.id,
    salonId: row.salon_id,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    amount: row.amount,
    paidAt: row.paid_at,
    notes: row.notes,
  };
}

export interface SalonCommissionSummary {
  salonId: string;
  salonName: string;
  appointmentCount: number;
  totalRevenue: number;
  totalCommission: number;
  totalPaid: number;
  balanceDue: number;
}

export function getCommissionSummary(from: string, to: string): SalonCommissionSummary[] {
  const rows = db
    .prepare(
      `SELECT s.id as salon_id, s.name as salon_name,
              COUNT(a.id) as appointment_count,
              COALESCE(SUM(a.price), 0) as total_revenue,
              COALESCE(SUM(a.commission_amount), 0) as total_commission
       FROM salons s
       LEFT JOIN appointments a
         ON a.salon_id = s.id AND a.status IN ('CONFIRMED', 'COMPLETED') AND a.date BETWEEN ? AND ?
       GROUP BY s.id, s.name
       ORDER BY s.name COLLATE NOCASE`
    )
    .all(from, to) as {
    salon_id: string;
    salon_name: string;
    appointment_count: number;
    total_revenue: number;
    total_commission: number;
  }[];

  return rows.map((row) => {
    const paid = db
      .prepare(
        `SELECT COALESCE(SUM(amount), 0) as total FROM commission_payments
         WHERE salon_id = ? AND period_start >= ? AND period_end <= ?`
      )
      .get(row.salon_id, from, to) as unknown as { total: number };

    return {
      salonId: row.salon_id,
      salonName: row.salon_name,
      appointmentCount: row.appointment_count,
      totalRevenue: row.total_revenue,
      totalCommission: row.total_commission,
      totalPaid: paid.total,
      balanceDue: Math.round((row.total_commission - paid.total) * 100) / 100,
    };
  });
}

export function listPayments(salonId: string): CommissionPayment[] {
  const rows = db
    .prepare("SELECT * FROM commission_payments WHERE salon_id = ? ORDER BY paid_at DESC")
    .all(salonId) as unknown as PaymentRow[];
  return rows.map(mapPayment);
}

export function createPayment(input: {
  salonId: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  notes?: string;
}): CommissionPayment {
  const id = newId();
  db.prepare(
    `INSERT INTO commission_payments (id, salon_id, period_start, period_end, amount, notes)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, input.salonId, input.periodStart, input.periodEnd, input.amount, input.notes ?? null);
  return mapPayment(
    db.prepare("SELECT * FROM commission_payments WHERE id = ?").get(id) as unknown as PaymentRow
  );
}
