import { format } from "date-fns";
import { auth } from "@/auth";
import { listAppointments } from "@/lib/repositories/appointments";
import { cancelAppointmentAction } from "@/lib/actions/appointments";
import type { AppointmentStatus } from "@/lib/types";

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  CONFIRMED: "Confirmado",
  CANCELLED: "Cancelado",
  COMPLETED: "Concluído",
};

export default async function SalonAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();
  const salonId = session!.user.salonId!;

  const appointments = listAppointments({
    salonId,
    status: (params.status as AppointmentStatus) || undefined,
  });

  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-zinc-900">Meus agendamentos</h2>
        <form className="flex items-center gap-2">
          <select
            name="status"
            defaultValue={params.status ?? ""}
            className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
          >
            <option value="">Todos</option>
            <option value="CONFIRMED">Confirmados</option>
            <option value="CANCELLED">Cancelados</option>
            <option value="COMPLETED">Concluídos</option>
          </select>
          <button type="submit" className="rounded-md border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-50">
            Filtrar
          </button>
        </form>
      </div>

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
                  Cliente {appointment.clientName}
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
                {appointment.status === "CONFIRMED" && appointment.date >= today && (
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
  );
}
