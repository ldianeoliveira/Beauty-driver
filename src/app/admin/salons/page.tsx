import { listSalons } from "@/lib/repositories/salons";
import { toggleSalonActiveAction, updateSalonAction } from "@/lib/actions/salons";
import { CreateSalonForm } from "./create-salon-form";

export default async function AdminSalonsPage() {
  const salons = listSalons();

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-1 text-base font-semibold text-zinc-900">Cadastrar salão</h2>
        <p className="mb-3 text-sm text-zinc-500">
          Você cria o acesso do salão diretamente. Compartilhe o e-mail e a senha inicial com o salão.
        </p>
        <CreateSalonForm />
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Salões cadastrados</h2>
        {salons.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum salão cadastrado ainda.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {salons.map((salon) => {
              const boundUpdate = updateSalonAction.bind(null, salon.id);
              const boundToggle = toggleSalonActiveAction.bind(null, salon.id, !salon.active);
              return (
                <li key={salon.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-zinc-900">
                        {salon.name}{" "}
                        {!salon.active && (
                          <span className="ml-2 rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">
                            inativo
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {salon.email} · comissão {salon.commissionPercent}%
                        {salon.phone ? ` · ${salon.phone}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <details className="relative">
                        <summary className="cursor-pointer list-none rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-50">
                          Editar
                        </summary>
                        <form
                          action={boundUpdate}
                          className="absolute right-0 z-10 mt-2 flex w-72 flex-col gap-2 rounded-md border border-zinc-200 bg-white p-3 shadow-lg"
                        >
                          <input
                            name="name"
                            defaultValue={salon.name}
                            required
                            className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
                          />
                          <input
                            name="phone"
                            defaultValue={salon.phone ?? ""}
                            placeholder="Telefone"
                            className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
                          />
                          <input
                            name="address"
                            defaultValue={salon.address ?? ""}
                            placeholder="Endereço"
                            className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
                          />
                          <input
                            name="commissionPercent"
                            type="number"
                            min={0}
                            max={100}
                            step={0.1}
                            defaultValue={salon.commissionPercent}
                            required
                            className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
                          />
                          <button
                            type="submit"
                            className="rounded-md bg-pink-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-pink-700"
                          >
                            Salvar
                          </button>
                        </form>
                      </details>
                      <form action={boundToggle}>
                        <button
                          type="submit"
                          className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-50"
                        >
                          {salon.active ? "Desativar" : "Ativar"}
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
