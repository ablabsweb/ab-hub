import Link from "next/link";
import { changePassword } from "@/actions/auth";
import { requireUser, homeFor } from "@/lib/auth";
import { Alert, PageTitle } from "@/components/ui";

export default async function ContaPage({
  searchParams,
}: {
  searchParams: { erro?: string; ok?: string };
}) {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-md p-6">
      <Link href={homeFor(user)} className="text-sm text-ab-red">
        ← Voltar
      </Link>
      <div className="mt-4">
        <PageTitle title="Minha conta" sub={`${user.name} · ${user.email}`} />
      </div>
      {searchParams.ok && <Alert tone="green">Senha alterada.</Alert>}
      {searchParams.erro === "atual" && <Alert>Senha atual incorreta.</Alert>}
      {searchParams.erro === "curta" && <Alert>A nova senha deve ter ao menos 6 caracteres.</Alert>}
      <form action={changePassword} className="card space-y-4">
        <div>
          <label className="label">Senha atual</label>
          <input name="current" type="password" required className="input" />
        </div>
        <div>
          <label className="label">Nova senha</label>
          <input name="next" type="password" required minLength={6} className="input" />
        </div>
        <button className="btn">Alterar senha</button>
      </form>
    </div>
  );
}
