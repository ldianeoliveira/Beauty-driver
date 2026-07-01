"use client";

import { useActionState, useRef, useEffect } from "react";
import { createSalonAction, type ActionState } from "@/lib/actions/salons";

const initialState: ActionState = {};

export function CreateSalonForm() {
  const [state, formAction, isPending] = useActionState(createSalonAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Nome do salão</label>
        <input name="name" required className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">E-mail de acesso</label>
        <input
          name="email"
          type="email"
          required
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Senha inicial</label>
        <input
          name="password"
          type="text"
          minLength={6}
          required
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          placeholder="Mínimo 6 caracteres"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Telefone (opcional)</label>
        <input name="phone" className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Endereço (opcional)</label>
        <input name="address" className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-zinc-700">Comissão (%)</label>
        <input
          name="commissionPercent"
          type="number"
          min={0}
          max={100}
          step={0.1}
          required
          defaultValue={20}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
      </div>
      {state.error && <p className="text-sm text-red-600 sm:col-span-3">{state.error}</p>}
      <div className="sm:col-span-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60"
        >
          {isPending ? "Criando..." : "Criar salão"}
        </button>
      </div>
    </form>
  );
}
