import Link from "next/link";
import { format } from "date-fns";
import { auth } from "@/auth";
import { listAppointments } from "@/lib/repositories/appointments";

export default async function SalonHomePage() {
  const session = await auth();
  const salonId = session!.user.salonId!;
  const today = format(new Date(), "yyyy-MM-dd");

  const upcoming = listAppointments({ salonId, from: today, status: "CONFIRMED" }).slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/salon/book"
        className="rounded-lg border border-pink-200 bg-pink-50 p-4 text-pink-800 hover:border-pink-400"
      >
        <p className="font-medium">+ Novo agendamento</p>
        <p className="text-sm text-pink-700">Ver horários disponíveis e agendar um cliente</p>
      </Link>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Próximos agendamentos</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum agendamento futuro.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {upcoming.map((appointment) => (
              <li key={appointment.id} className="py-2 text-sm">
                <span className="font-medium">
                  {format(new Date(`${appointment.date}T00:00:00`), "dd/MM")} {appointment.startTime}
                </span>{" "}
                · {appointment.serviceName} · cliente {appointment.clientName}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
