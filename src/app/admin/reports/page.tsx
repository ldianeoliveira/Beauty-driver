import { endOfMonth, format, startOfMonth } from "date-fns";
import { getCommissionSummary, listPayments } from "@/lib/repositories/commissions";
import { MarkPaidForm } from "./mark-paid-form";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const from = params.from || format(startOfMonth(new Date()), "yyyy-MM-dd");
  const to = params.to || format(endOfMonth(new Date()), "yyyy-MM-dd");

  const summary = getCommissionSummary(from, to);

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Período</h2>
        <form className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700">De</label>
            <input name="from" type="date" defaultValue={from} className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700">Até</label>
            <input name="to" type="date" defaultValue={to} className="rounded-md border border-zinc-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="rounded-md bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700">
            Atualizar
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Comissões por salão</h2>
        {summary.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum salão cadastrado.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {summary.map((row) => {
              const payments = listPayments(row.salonId);
              return (
                <div key={row.salonId} className="rounded-md border border-zinc-100 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-zinc-900">{row.salonName}</p>
                      <p className="text-sm text-zinc-500">
                        {row.appointmentCount} agendamento(s) · faturamento R$ {row.totalRevenue.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="text-zinc-700">
                        Comissão do período:{" "}
                        <strong>R$ {row.totalCommission.toFixed(2)}</strong>
                      </p>
                      <p className="text-zinc-500">
                        Pago: R$ {row.totalPaid.toFixed(2)} · Saldo:{" "}
                        <strong className={row.balanceDue > 0 ? "text-red-600" : "text-green-600"}>
                          R$ {row.balanceDue.toFixed(2)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm text-pink-700 hover:underline">
                      Registrar pagamento / ver histórico
                    </summary>
                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start">
                      <MarkPaidForm
                        salonId={row.salonId}
                        periodStart={from}
                        periodEnd={to}
                        defaultAmount={row.balanceDue}
                      />
                    </div>
                    {payments.length > 0 && (
                      <ul className="mt-2 flex flex-col gap-1 text-xs text-zinc-500">
                        {payments.map((p) => (
                          <li key={p.id}>
                            R$ {p.amount.toFixed(2)} pago em {p.paidAt.slice(0, 10)} (
                            {p.periodStart} a {p.periodEnd}){p.notes ? ` · ${p.notes}` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
