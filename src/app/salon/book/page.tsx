import { listServices } from "@/lib/repositories/services";
import { BookingForm } from "./booking-form";

export default async function SalonBookPage() {
  const services = listServices({ activeOnly: true });

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-1 text-base font-semibold text-zinc-900">Novo agendamento</h2>
        <p className="mb-4 text-sm text-zinc-500">
          Escolha o serviço e a data para ver os horários disponíveis na agenda.
        </p>
        {services.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhum serviço disponível no momento.</p>
        ) : (
          <BookingForm services={services} />
        )}
      </section>
    </div>
  );
}
