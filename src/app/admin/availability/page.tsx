import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { listExceptions, listWeeklySlots } from "@/lib/repositories/availability";
import { deleteExceptionAction, deleteWeeklySlotAction } from "@/lib/actions/availability";
import { WeeklySlotForm } from "./weekly-slot-form";
import { ExceptionForm } from "./exception-form";

const DAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const EXCEPTION_LABELS: Record<string, string> = {
  BLOCK_DAY: "Dia bloqueado",
  BLOCK_RANGE: "Horário bloqueado",
  EXTRA_RANGE: "Horário extra",
};

export default async function AdminAvailabilityPage() {
  const slots = listWeeklySlots();
  const today = format(new Date(), "yyyy-MM-dd");
  const inNinetyDays = format(addDays(new Date(), 90), "yyyy-MM-dd");
  const exceptions = listExceptions(today, inNinetyDays);

  const slotsByDay = new Map<number, typeof slots>();
  for (const slot of slots) {
    const list = slotsByDay.get(slot.dayOfWeek) ?? [];
    list.push(slot);
    slotsByDay.set(slot.dayOfWeek, list);
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-1 text-base font-semibold text-zinc-900">Agenda semanal padrão</h2>
        <p className="mb-3 text-sm text-zinc-500">
          Defina os dias e horários em que você atende. Os salões só poderão agendar dentro desses
          períodos.
        </p>
        <WeeklySlotForm />

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DAYS.map((day, index) => {
            const daySlots = slotsByDay.get(index) ?? [];
            return (
              <div key={day} className="rounded-md border border-zinc-100 p-3">
                <p className="mb-2 text-sm font-medium text-zinc-900">{day}</p>
                {daySlots.length === 0 ? (
                  <p className="text-xs text-zinc-400">Sem atendimento</p>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {daySlots.map((slot) => (
                      <li key={slot.id} className="flex items-center justify-between text-sm text-zinc-700">
                        <span>
                          {slot.startTime} – {slot.endTime}
                        </span>
                        <form action={deleteWeeklySlotAction.bind(null, slot.id)}>
                          <button type="submit" className="text-xs text-red-600 hover:underline">
                            remover
                          </button>
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-1 text-base font-semibold text-zinc-900">Exceções pontuais</h2>
        <p className="mb-3 text-sm text-zinc-500">
          Bloqueie um dia/horário específico (feriado, folga) ou abra um horário extra fora da agenda
          semanal.
        </p>
        <ExceptionForm />

        <ul className="mt-4 flex flex-col divide-y divide-zinc-100">
          {exceptions.length === 0 && (
            <li className="py-3 text-sm text-zinc-500">Nenhuma exceção nos próximos 90 dias.</li>
          )}
          {exceptions.map((exception) => (
            <li key={exception.id} className="flex items-center justify-between py-2 text-sm">
              <span>
                <strong>{format(new Date(`${exception.date}T00:00:00`), "dd/MM/yyyy (EEEE)", { locale: ptBR })}</strong>{" "}
                — {EXCEPTION_LABELS[exception.type]}
                {exception.startTime && ` (${exception.startTime}–${exception.endTime})`}
                {exception.reason && ` · ${exception.reason}`}
              </span>
              <form action={deleteExceptionAction.bind(null, exception.id)}>
                <button type="submit" className="text-xs text-red-600 hover:underline">
                  remover
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
