import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { NavShell } from "@/components/nav-shell";

const links = [
  { href: "/admin", label: "Início" },
  { href: "/admin/services", label: "Serviços" },
  { href: "/admin/availability", label: "Agenda disponível" },
  { href: "/admin/salons", label: "Salões" },
  { href: "/admin/appointments", label: "Agendamentos" },
  { href: "/admin/reports", label: "Relatórios" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <NavShell title="Painel da fornecedora" userName={session.user.name ?? ""} links={links}>
      {children}
    </NavShell>
  );
}
