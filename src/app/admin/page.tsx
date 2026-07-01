import Link from "next/link";
import { format } from "date-fns";
import { listAppointments } from "@/lib/repositories/appointments";
import { listSalons } from "@/lib/repositories/salons";
import { listServices } from "@/lib/repositories/services";

export default async function AdminHomePage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const todaysAppointments = listAppointments({ from: today, to: today, status: "CONFIRMED" });
  const salons = listSalons();
  const activeSalons = salons.filter((s) => s.active);
  const services = listServices({ activeOnly: true });

  const cards = [
    { label: "Agendamentos hoje", value: todaysAppointments.length, href: "/admin/appointments" },
    { label: "Salões ativos", value: activeSalons.length, href: "/admin/salons" },
    { label: "Serviços ativos", value: services.length, href: "/admin/services" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-lg border border-zinc-200 bg-white p-4 hover:border-pink-300"
          >
            <p className="text-sm text-zinc-500">{card.label}</p>
            <p className="mt-1 text-3xl font-semibold text-zinc-900">{card.value}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Agendamentos de hoje</h2>
        {todaysAppointments.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum agendamento confirmado para hoje.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {todaysAppointments.map((appointment) => (
              <li key={appointment.id} className="py-2 text-sm">
                <span className="font-medium">
                  {appointment.startTime}–{appointment.endTime}
                </span>{" "}
                · {appointment.serviceName} · {appointment.salonName} · cliente {appointment.clientName}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
