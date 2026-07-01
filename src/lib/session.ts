import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Não autorizado");
  }
  return session.user;
}

export async function requireSalon() {
  const session = await auth();
  if (!session?.user || session.user.role !== "SALON" || !session.user.salonId) {
    throw new Error("Não autorizado");
  }
  return session.user as typeof session.user & { salonId: string };
}
