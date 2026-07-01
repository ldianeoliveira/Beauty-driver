import { endOfMonth, format, startOfMonth } from "date-fns";
import { auth } from "@/auth";
import { getCommissionSummary, listPayments } from "@/lib/repositories/commissions";

export default async function SalonReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();
  const salonId = session!.user.salonId!;

  const from = params.from || format(startOfMonth(new Date()), "yyyy-MM-dd");
  const to = params.to || format(endOfMonth(new Date()), "yyyy-MM-dd");

  const summary = getCommissionSummary(from, to).find((row) => row.salonId === salonId);
  const payments = listPayments(salonId);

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
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Resumo de comissão</h2>
        {summary ? (
          <div className="flex flex-col gap-1 text-sm text-zinc-700">
            <p>{summary.appointmentCount} agendamento(s) no período</p>
            <p>Faturamento: R$ {summary.totalRevenue.toFixed(2)}</p>
            <p>Comissão devida: R$ {summary.totalCommission.toFixed(2)}</p>
            <p>Pago: R$ {summary.totalPaid.toFixed(2)}</p>
            <p className={summary.balanceDue > 0 ? "text-red-600" : "text-green-600"}>
              Saldo: R$ {summary.balanceDue.toFixed(2)}
            </p>
          </div>
        ) : (
          <p className="text-sm text-zinc-500">Sem dados para o período.</p>
        )}
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Histórico de pagamentos</h2>
        {payments.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum pagamento registrado ainda.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm text-zinc-600">
            {payments.map((p) => (
              <li key={p.id}>
                R$ {p.amount.toFixed(2)} pago em {p.paidAt.slice(0, 10)} ({p.periodStart} a {p.periodEnd})
                {p.notes ? ` · ${p.notes}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
