"use client";

import { useActionState, useRef, useState, useEffect } from "react";
import { createExceptionAction, type ActionState } from "@/lib/actions/availability";

const initialState: ActionState = {};

export function ExceptionForm() {
  const [state, formAction, isPending] = useActionState(createExceptionAction, initialState);
  const [type, setType] = useState("BLOCK_DAY");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Data</label>
        <input name="date" type="date" required className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Tipo</label>
        <select
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
        >
          <option value="BLOCK_DAY">Bloquear o dia inteiro</option>
          <option value="BLOCK_RANGE">Bloquear um horário específico</option>
          <option value="EXTRA_RANGE">Abrir horário extra</option>
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Início</label>
        <input
          name="startTime"
          type="time"
          disabled={type === "BLOCK_DAY"}
          required={type !== "BLOCK_DAY"}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm disabled:bg-zinc-100"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Término</label>
        <input
          name="endTime"
          type="time"
          disabled={type === "BLOCK_DAY"}
          required={type !== "BLOCK_DAY"}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm disabled:bg-zinc-100"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Motivo (opcional)</label>
        <input name="reason" className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      {state.error && <p className="text-sm text-red-600 sm:col-span-5">{state.error}</p>}
      <div className="sm:col-span-5">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60"
        >
          {isPending ? "Adicionando..." : "Adicionar exceção"}
        </button>
      </div>
    </form>
  );
}
