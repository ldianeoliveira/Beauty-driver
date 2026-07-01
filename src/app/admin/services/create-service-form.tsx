"use client";

import { useActionState, useRef, useEffect } from "react";
import { createServiceAction, type ActionState } from "@/lib/actions/services";

const initialState: ActionState = {};

export function CreateServiceForm() {
  const [state, formAction, isPending] = useActionState(createServiceAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
      <div className="flex flex-col gap-1 sm:col-span-2">
        <label className="text-sm font-medium text-zinc-700">Nome do serviço</label>
        <input
          name="name"
          required
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          placeholder="Ex: Design de sobrancelhas"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Duração (min)</label>
        <input
          name="durationMinutes"
          type="number"
          min={5}
          step={5}
          required
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Preço (R$)</label>
        <input
          name="price"
          type="number"
          min={0}
          step={0.01}
          required
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1 sm:col-span-4">
        <label className="text-sm font-medium text-zinc-700">Descrição (opcional)</label>
        <input name="description" className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      {state.error && <p className="text-sm text-red-600 sm:col-span-4">{state.error}</p>}
      <div className="sm:col-span-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60"
        >
          {isPending ? "Adicionando..." : "Adicionar serviço"}
        </button>
      </div>
    </form>
  );
}
