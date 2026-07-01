import { format } from "date-fns";
import { listAppointments } from "@/lib/repositories/appointments";
import { listSalons } from "@/lib/repositories/salons";
import { cancelAppointmentAction } from "@/lib/actions/appointments";
import type { AppointmentStatus } from "@/lib/types";

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  CONFIRMED: "Confirmado",
  CANCELLED: "Cancelado",
  COMPLETED: "Concluído",
};

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ salonId?: string; from?: string; to?: string; status?: string }>;
}) {
  const params = await searchParams;
  const salons = listSalons();
  const today = format(new Date(), "yyyy-MM-dd");

  const appointments = listAppointments({
    salonId: params.salonId || undefined,
    from: params.from || today,
    to: params.to || undefined,
    status: (params.status as AppointmentStatus) || undefined,
  });

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Filtrar agendamentos</h2>
        <form className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700">Salão</label>
            <select
              name="salonId"
              defaultValue={params.salonId ?? ""}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              {salons.map((salon) => (
                <option key={salon.id} value={salon.id}>
                  {salon.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700">De</label>
            <input
              name="from"
              type="date"
              defaultValue={params.from ?? today}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700">Até</label>
            <input
              name="to"
              type="date"
              defaultValue={params.to ?? ""}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700">Status</label>
            <select
              name="status"
              defaultValue={params.status ?? ""}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              <option value="CONFIRMED">Confirmado</option>
              <option value="CANCELLED">Cancelado</option>
              <option value="COMPLETED">Concluído</option>
            </select>
          </div>
          <div className="sm:col-span-4">
            <button
              type="submit"
              className="rounded-md bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700"
            >
              Filtrar
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">
          Agendamentos ({appointments.length})
        </h2>
        {appointments.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum agendamento encontrado.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {appointments.map((appointment) => (
              <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-medium text-zinc-900">
                    {format(new Date(`${appointment.date}T00:00:00`), "dd/MM/yyyy")} · {appointment.startTime}–
                    {appointment.endTime} · {appointment.serviceName}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {appointment.salonName} · cliente {appointment.clientName}
                    {appointment.clientPhone ? ` (${appointment.clientPhone})` : ""} · R${" "}
                    {appointment.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${
                      appointment.status === "CONFIRMED"
                        ? "bg-green-100 text-green-700"
                        : appointment.status === "CANCELLED"
                          ? "bg-red-100 text-red-700"
                          : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {STATUS_LABELS[appointment.status]}
                  </span>
                  {appointment.status === "CONFIRMED" && (
                    <form action={cancelAppointmentAction.bind(null, appointment.id)}>
                      <button type="submit" className="text-xs text-red-600 hover:underline">
                        cancelar
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
