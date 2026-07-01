"use client";

import { useActionState, useRef, useEffect } from "react";
import { createPaymentAction, type ActionState } from "@/lib/actions/commissions";

const initialState: ActionState = {};

export function MarkPaidForm({
  salonId,
  periodStart,
  periodEnd,
  defaultAmount,
}: {
  salonId: string;
  periodStart: string;
  periodEnd: string;
  defaultAmount: number;
}) {
  const [state, formAction, isPending] = useActionState(createPaymentAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="salonId" value={salonId} />
      <input type="hidden" name="periodStart" value={periodStart} />
      <input type="hidden" name="periodEnd" value={periodEnd} />
      <div className="flex flex-col gap-1">
        <label className="text-xs text-zinc-600">Valor (R$)</label>
        <input
          name="amount"
          type="number"
          step="0.01"
          min="0"
          defaultValue={defaultAmount > 0 ? defaultAmount.toFixed(2) : ""}
          required
          className="w-28 rounded-md border border-zinc-300 px-2 py-1 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-zinc-600">Observação</label>
        <input name="notes" className="rounded-md border border-zinc-300 px-2 py-1 text-sm" />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-pink-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60"
      >
        {isPending ? "Salvando..." : "Marcar como pago"}
      </button>
      {state.error && <p className="w-full text-xs text-red-600">{state.error}</p>}
    </form>
  );
}
