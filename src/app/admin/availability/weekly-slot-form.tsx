"use client";

import { useActionState, useRef, useEffect } from "react";
import { createWeeklySlotAction, type ActionState } from "@/lib/actions/availability";

const initialState: ActionState = {};

const DAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function WeeklySlotForm() {
  const [state, formAction, isPending] = useActionState(createWeeklySlotAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Dia da semana</label>
        <select name="dayOfWeek" required className="rounded-md border border-zinc-300 px-3 py-2 text-sm">
          {DAYS.map((day, index) => (
            <option key={day} value={index}>
              {day}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Início</label>
        <input name="startTime" type="time" required className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Término</label>
        <input name="endTime" type="time" required className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex items-end">
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-md bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60"
        >
          {isPending ? "Adicionando..." : "Adicionar horário"}
        </button>
      </div>
      {state.error && <p className="text-sm text-red-600 sm:col-span-4">{state.error}</p>}
    </form>
  );
}
