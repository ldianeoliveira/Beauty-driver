import { listServices } from "@/lib/repositories/services";
import { toggleServiceActiveAction, updateServiceAction } from "@/lib/actions/services";
import { CreateServiceForm } from "./create-service-form";

export default async function AdminServicesPage() {
  const services = listServices();

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Novo serviço</h2>
        <CreateServiceForm />
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Serviços cadastrados</h2>
        {services.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum serviço cadastrado ainda.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {services.map((service) => {
              const boundUpdate = updateServiceAction.bind(null, service.id);
              const boundToggle = toggleServiceActiveAction.bind(null, service.id, !service.active);
              return (
                <li key={service.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-zinc-900">
                        {service.name}{" "}
                        {!service.active && (
                          <span className="ml-2 rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">
                            inativo
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {service.durationMinutes} min · R$ {service.price.toFixed(2)}
                        {service.description ? ` · ${service.description}` : ""}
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
                            defaultValue={service.name}
                            required
                            className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
                          />
                          <input
                            name="description"
                            defaultValue={service.description ?? ""}
                            placeholder="Descrição"
                            className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
                          />
                          <div className="flex gap-2">
                            <input
                              name="durationMinutes"
                              type="number"
                              min={5}
                              step={5}
                              defaultValue={service.durationMinutes}
                              required
                              className="w-1/2 rounded-md border border-zinc-300 px-2 py-1 text-sm"
                            />
                            <input
                              name="price"
                              type="number"
                              min={0}
                              step={0.01}
                              defaultValue={service.price}
                              required
                              className="w-1/2 rounded-md border border-zinc-300 px-2 py-1 text-sm"
                            />
                          </div>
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
                          {service.active ? "Desativar" : "Ativar"}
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
