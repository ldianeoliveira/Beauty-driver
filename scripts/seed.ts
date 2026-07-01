import bcrypt from "bcryptjs";
import { getUserByEmail, createUser } from "@/lib/repositories/users";
import { createSalon, listSalons } from "@/lib/repositories/salons";
import { createService, listServices } from "@/lib/repositories/services";
import { createWeeklySlot, listWeeklySlots } from "@/lib/repositories/availability";

function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL || "admin@beautydriver.com";
  const password = process.env.SEED_ADMIN_PASSWORD || "admin123";

  if (getUserByEmail(email)) {
    console.log(`Admin já existe: ${email}`);
    return;
  }

  createUser({
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    role: "ADMIN",
    name: "Administradora",
  });
  console.log(`Admin criado: ${email} / senha: ${password}`);
}

function seedDemoSalon() {
  if (listSalons().length > 0) {
    console.log("Já existem salões cadastrados, pulando criação de salão de demonstração.");
    return;
  }

  const email = "salao.demo@beautydriver.com";
  const password = "salao123";
  createSalon({
    name: "Salão Demonstração",
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    phone: "(11) 90000-0000",
    commissionPercent: 20,
  });
  console.log(`Salão de demonstração criado: ${email} / senha: ${password}`);
}

function seedServices() {
  if (listServices().length > 0) {
    console.log("Já existem serviços cadastrados, pulando.");
    return;
  }

  createService({ name: "Design de sobrancelhas", durationMinutes: 30, price: 60 });
  createService({ name: "Limpeza de pele", durationMinutes: 60, price: 120 });
  createService({ name: "Massagem relaxante", durationMinutes: 50, price: 150 });
  console.log("Serviços de demonstração criados.");
}

function seedAvailability() {
  if (listWeeklySlots().length > 0) {
    console.log("Já existe agenda semanal configurada, pulando.");
    return;
  }

  // Terça a sábado, 9h-12h e 13h-18h
  for (const day of [2, 3, 4, 5, 6]) {
    createWeeklySlot({ dayOfWeek: day, startTime: "09:00", endTime: "12:00" });
    createWeeklySlot({ dayOfWeek: day, startTime: "13:00", endTime: "18:00" });
  }
  console.log("Agenda semanal padrão criada (terça a sábado, 9h-12h e 13h-18h).");
}

seedAdmin();
seedDemoSalon();
seedServices();
seedAvailability();
console.log("Seed concluído.");
