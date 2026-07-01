"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { format } from "date-fns";
import { bookAppointmentAction, getAvailableStartTimesAction, type ActionState } from "@/lib/actions/appointments";
import type { Service } from "@/lib/types";

const initialState: ActionState = {};

export function BookingForm({ services }: { services: Service[] }) {
  const [state, formAction, isPending] = useActionState(bookAppointmentAction, initialState);
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [startTime, setStartTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [isLoadingSlots, startSlotsTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startSlotsTransition(async () => {
      if (!serviceId || !date) {
        setSlots([]);
        setStartTime("");
        return;
      }
      const result = await getAvailableStartTimesAction(serviceId, date);
      setSlots(result);
      setStartTime((current) => (result.includes(current) ? current : ""));
    });
  }, [serviceId, date]);

  useEffect(() => {
    if (state.success) {
      startSlotsTransition(() => {
        formRef.current?.reset();
        setStartTime("");
      });
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-zinc-700">Serviço</label>
          <select
            name="serviceId"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            required
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          >
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} ({service.durationMinutes} min · R$ {service.price.toFixed(2)})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-zinc-700">Data</label>
          <input
            name="date"
            type="date"
            value={date}
            min={format(new Date(), "yyyy-MM-dd")}
            onChange={(e) => setDate(e.target.value)}
            required
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Horário disponível</label>
        {isLoadingSlots ? (
          <p className="text-sm text-zinc-500">Carregando horários...</p>
        ) : slots.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum horário disponível nesta data.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setStartTime(slot)}
                className={`rounded-md border px-3 py-1.5 text-sm ${
                  startTime === slot
                    ? "border-pink-600 bg-pink-600 text-white"
                    : "border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        )}
        <input type="hidden" name="startTime" value={startTime} required />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-zinc-700">Nome do cliente</label>
          <input name="clientName" required className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-zinc-700">Telefone do cliente (opcional)</label>
          <input name="clientPhone" className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Observações (opcional)</label>
        <textarea name="notes" rows={2} className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && <p className="text-sm text-green-600">Agendamento confirmado!</p>}

      <button
        type="submit"
        disabled={isPending || !startTime}
        className="self-start rounded-md bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60"
      >
        {isPending ? "Agendando..." : "Confirmar agendamento"}
      </button>
    </form>
  );
}
