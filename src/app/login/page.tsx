import { login } from "@/actions/auth";
import { Alert } from "@/components/ui";

export default function LoginPage({ searchParams }: { searchParams: { erro?: string } }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ab-black p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="AB HUB — Gestão de Atividades" className="mx-auto mb-6 h-24 w-auto" />
        <h1 className="mb-4 text-center font-display text-lg font-bold">Acessar o sistema</h1>
        {searchParams.erro && <Alert>E-mail ou senha inválidos.</Alert>}
        <form action={login} className="space-y-4">
          <div>
            <label className="label">E-mail</label>
            <input name="email" type="email" required autoComplete="username" className="input" />
          </div>
          <div>
            <label className="label">Senha</label>
            <input name="password" type="password" required autoComplete="current-password" className="input" />
          </div>
          <button className="btn w-full">Entrar</button>
        </form>
      </div>
    </div>
  );
}
