import { db } from "@/lib/db";
import { newId } from "@/lib/id";
import { createUser, getUserById } from "@/lib/repositories/users";
import type { Salon, SalonWithUser } from "@/lib/types";

interface SalonRow {
  id: string;
  user_id: string;
  name: string;
  phone: string | null;
  address: string | null;
  commission_percent: number;
  active: number;
  created_at: string;
}

function mapSalon(row: SalonRow): Salon {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    phone: row.phone,
    address: row.address,
    commissionPercent: row.commission_percent,
    active: row.active === 1,
    createdAt: row.created_at,
  };
}

export function listSalons(): SalonWithUser[] {
  const rows = db
    .prepare(
      `SELECT s.*, u.email as email FROM salons s
       JOIN users u ON u.id = s.user_id
       ORDER BY s.name COLLATE NOCASE`
    )
    .all() as unknown as (SalonRow & { email: string })[];
  return rows.map((row) => ({ ...mapSalon(row), email: row.email }));
}

export function getSalonById(id: string): Salon | undefined {
  const row = db.prepare("SELECT * FROM salons WHERE id = ?").get(id) as unknown as SalonRow | undefined;
  return row ? mapSalon(row) : undefined;
}

export function getSalonByUserId(userId: string): Salon | undefined {
  const row = db
    .prepare("SELECT * FROM salons WHERE user_id = ?")
    .get(userId) as unknown as SalonRow | undefined;
  return row ? mapSalon(row) : undefined;
}

export function createSalon(input: {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  address?: string;
  commissionPercent: number;
}): Salon {
  const user = createUser({
    email: input.email,
    passwordHash: input.passwordHash,
    role: "SALON",
    name: input.name,
  });
  const id = newId();
  db.prepare(
    `INSERT INTO salons (id, user_id, name, phone, address, commission_percent, active)
     VALUES (?, ?, ?, ?, ?, ?, 1)`
  ).run(id, user.id, input.name, input.phone ?? null, input.address ?? null, input.commissionPercent);
  return getSalonById(id)!;
}

export function updateSalon(
  id: string,
  fields: Partial<Pick<Salon, "name" | "phone" | "address" | "commissionPercent">>
): void {
  const current = getSalonById(id);
  if (!current) throw new Error("Salão não encontrado");
  db.prepare(
    `UPDATE salons SET name = ?, phone = ?, address = ?, commission_percent = ? WHERE id = ?`
  ).run(
    fields.name ?? current.name,
    fields.phone ?? current.phone,
    fields.address ?? current.address,
    fields.commissionPercent ?? current.commissionPercent,
    id
  );
}

export function setSalonActive(id: string, active: boolean): void {
  db.prepare("UPDATE salons SET active = ? WHERE id = ?").run(active ? 1 : 0, id);
}

export function getSalonWithUser(id: string): SalonWithUser | undefined {
  const salon = getSalonById(id);
  if (!salon) return undefined;
  const user = getUserById(salon.userId);
  if (!user) return undefined;
  return { ...salon, email: user.email };
}
