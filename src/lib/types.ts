export type Role = "ADMIN" | "SALON";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  name: string;
  createdAt: string;
}

export interface Salon {
  id: string;
  userId: string;
  name: string;
  phone: string | null;
  address: string | null;
  commissionPercent: number;
  active: boolean;
  createdAt: string;
}

export interface SalonWithUser extends Salon {
  email: string;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number;
  active: boolean;
  createdAt: string;
}

export interface WeeklySlot {
  id: string;
  dayOfWeek: number; // 0 = Sunday .. 6 = Saturday
  startTime: string; // "HH:MM"
  endTime: string;
  active: boolean;
  createdAt: string;
}

export type ExceptionType = "BLOCK_DAY" | "BLOCK_RANGE" | "EXTRA_RANGE";

export interface AvailabilityException {
  id: string;
  date: string; // "YYYY-MM-DD"
  type: ExceptionType;
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
  createdAt: string;
}

export type AppointmentStatus = "CONFIRMED" | "CANCELLED" | "COMPLETED";

export interface Appointment {
  id: string;
  salonId: string;
  serviceId: string;
  clientName: string;
  clientPhone: string | null;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  price: number;
  commissionPercent: number;
  commissionAmount: number;
  notes: string | null;
  createdAt: string;
  cancelledAt: string | null;
  cancelledBy: string | null;
}

export interface AppointmentWithDetails extends Appointment {
  salonName: string;
  serviceName: string;
}

export interface CommissionPayment {
  id: string;
  salonId: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  paidAt: string;
  notes: string | null;
}

export interface TimeRange {
  startTime: string;
  endTime: string;
}
