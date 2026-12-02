import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createGuardian, linkStudent, resetGuardianPassword } from "@/actions/admin";
import { Alert, Empty, PageTitle } from "@/components/ui";

export default async function ResponsaveisPage({
  params,
  searchParams,
}: {
  params: { unitId: string };
  searchParams: { erro?: string };
}) {
  const { unit } = await requireUnitAccess(params.unitId);
  const [guardians, students] = await Promise.all([
    prisma.user.findMany({
      where: { unitId: unit.id, role: "GUARDIAN" },
      orderBy: { name: "asc" },
      include: { students: { include: { student: true } } },
    }),
    prisma.student.findMany({ where: { unitId: unit.id, active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <>
      <PageTitle title="Responsáveis" sub="Cada responsável tem login próprio e enxerga só os alunos vinculados a ele." />
      {searchParams.erro === "dados" && <Alert>Preencha nome, e-mail e senha (6+ caracteres).</Alert>}
      {searchParams.erro === "email" && <Alert>Já existe um usuário com esse e-mail.</Alert>}

      <form action={createGuardian} className="card mb-8 grid gap-4 md:grid-cols-3">
        <input type="hidden" name="unitId" value={unit.id} />
        <div>
          <label className="label">Nome</label>
          <input name="name" required className="input" />
        </div>
        <div>
          <label className="label">E-mail (login)</label>
          <input name="email" type="email" required className="input" />
        </div>
        <div>
          <label className="label">Senha inicial</label>
          <input name="password" required minLength={6} className="input" />
        </div>
        <div>
          <label className="label">Telefone / WhatsApp</label>
          <input name="phone" className="input" />
        </div>
        <div>
          <label className="label">CPF</label>
          <input name="cpf" className="input" />
        </div>
        <div>
          <label className="label">Alunos vinculados</label>
          <select name="studentIds" multiple size={4} className="input">
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-gray-400">Ctrl/Cmd para selecionar mais de um.</p>
        </div>
        <div className="md:col-span-3">
          <button className="btn">Cadastrar responsável</button>
        </div>
      </form>

      <div className="space-y-3">
        {guardians.map((g) => (
          <div key={g.id} className="card">
            <p className="font-semibold">{g.name}</p>
            <p className="text-sm text-gray-500">
              {g.email} {g.phone && `· ${g.phone}`}
            </p>
            <p className="mt-1 text-sm">
              Alunos: {g.students.map((l) => l.student.name).join(", ") || "nenhum vinculado"}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <form action={linkStudent} className="flex gap-2">
                <input type="hidden" name="unitId" value={unit.id} />
                <input type="hidden" name="guardianId" value={g.id} />
                <select name="studentId" className="input !w-auto !py-1" required>
                  <option value="">Vincular aluno…</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button className="btn-ghost">Vincular</button>
              </form>
              <form action={resetGuardianPassword} className="flex gap-2">
                <input type="hidden" name="unitId" value={unit.id} />
                <input type="hidden" name="id" value={g.id} />
                <input name="password" placeholder="Nova senha" minLength={6} className="input !w-36 !py-1" />
                <button className="btn-ghost">Redefinir senha</button>
              </form>
            </div>
          </div>
        ))}
        {guardians.length === 0 && <Empty>Nenhum responsável cadastrado.</Empty>}
      </div>
    </>
  );
}
