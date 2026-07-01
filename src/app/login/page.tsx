import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/salon");
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-zinc-900">Beauty Driver</h1>
        <p className="mt-1 text-sm text-zinc-500">Agenda online de serviços de estética</p>
      </div>
      <LoginForm />
    </div>
  );
}
