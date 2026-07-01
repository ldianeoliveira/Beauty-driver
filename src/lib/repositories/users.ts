import { db } from "@/lib/db";
import { newId } from "@/lib/id";
import type { Role, User } from "@/lib/types";

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  role: Role;
  name: string;
  created_at: string;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    name: row.name,
    createdAt: row.created_at,
  };
}

export function getUserByEmail(email: string): User | undefined {
  const row = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase()) as unknown as UserRow | undefined;
  return row ? mapUser(row) : undefined;
}

export function getUserById(id: string): User | undefined {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as unknown as UserRow | undefined;
  return row ? mapUser(row) : undefined;
}

export function createUser(input: {
  email: string;
  passwordHash: string;
  role: Role;
  name: string;
}): User {
  const id = newId();
  db.prepare(
    "INSERT INTO users (id, email, password_hash, role, name) VALUES (?, ?, ?, ?, ?)"
  ).run(id, input.email.toLowerCase(), input.passwordHash, input.role, input.name);
  return getUserById(id)!;
}

export function updateUserPassword(id: string, passwordHash: string): void {
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(passwordHash, id);
}
