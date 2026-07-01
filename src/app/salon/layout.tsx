import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { NavShell } from "@/components/nav-shell";

const links = [
  { href: "/salon", label: "Início" },
  { href: "/salon/book", label: "Novo agendamento" },
  { href: "/salon/appointments", label: "Meus agendamentos" },
  { href: "/salon/reports", label: "Comissões" },
];

export default async function SalonLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "SALON") {
    redirect("/login");
  }

  return (
    <NavShell title="Painel do salão" userName={session.user.name ?? ""} links={links}>
      {children}
    </NavShell>
  );
}
