import { db } from "@/lib/db";
import { newId } from "@/lib/id";
import type { Service } from "@/lib/types";

interface ServiceRow {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number;
  active: number;
  created_at: string;
}

function mapService(row: ServiceRow): Service {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    durationMinutes: row.duration_minutes,
    price: row.price,
    active: row.active === 1,
    createdAt: row.created_at,
  };
}

export function listServices(options: { activeOnly?: boolean } = {}): Service[] {
  const rows = options.activeOnly
    ? (db
        .prepare("SELECT * FROM services WHERE active = 1 ORDER BY name COLLATE NOCASE")
        .all() as unknown as ServiceRow[])
    : (db.prepare("SELECT * FROM services ORDER BY name COLLATE NOCASE").all() as unknown as ServiceRow[]);
  return rows.map(mapService);
}

export function getServiceById(id: string): Service | undefined {
  const row = db.prepare("SELECT * FROM services WHERE id = ?").get(id) as unknown as ServiceRow | undefined;
  return row ? mapService(row) : undefined;
}

export function createService(input: {
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
}): Service {
  const id = newId();
  db.prepare(
    `INSERT INTO services (id, name, description, duration_minutes, price, active)
     VALUES (?, ?, ?, ?, ?, 1)`
  ).run(id, input.name, input.description ?? null, input.durationMinutes, input.price);
  return getServiceById(id)!;
}

export function updateService(
  id: string,
  fields: Partial<Pick<Service, "name" | "description" | "durationMinutes" | "price">>
): void {
  const current = getServiceById(id);
  if (!current) throw new Error("Serviço não encontrado");
  db.prepare(
    `UPDATE services SET name = ?, description = ?, duration_minutes = ?, price = ? WHERE id = ?`
  ).run(
    fields.name ?? current.name,
    fields.description ?? current.description,
    fields.durationMinutes ?? current.durationMinutes,
    fields.price ?? current.price,
    id
  );
}

export function setServiceActive(id: string, active: boolean): void {
  db.prepare("UPDATE services SET active = ? WHERE id = ?").run(active ? 1 : 0, id);
}
