import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createStudent, toggleStudent } from "@/actions/admin";
import { brl, dateBR } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

export default async function AlunosPage({ params }: { params: { unitId: string } }) {
  const { unit } = await requireUnitAccess(params.unitId);
  const students = await prisma.student.findMany({
    where: { unitId: unit.id },
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: { guardians: { include: { guardian: true } } },
  });

  return (
    <>
      <PageTitle title="Alunos" sub={`${students.length} cadastrados em ${unit.name}`} />
      <form action={createStudent} className="card mb-8 grid gap-4 md:grid-cols-6">
        <input type="hidden" name="unitId" value={unit.id} />
        <div className="md:col-span-2">
          <label className="label">Nome</label>
          <input name="name" required className="input" />
        </div>
        <div>
          <label className="label">Nascimento</label>
          <input name="birthDate" type="date" className="input" />
        </div>
        <div>
          <label className="label">Categoria</label>
          <input name="category" placeholder="Sub-9" className="input" />
        </div>
        <div>
          <label className="label">Mensalidade (R$)</label>
          <input name="monthlyFee" placeholder="150,00" className="input" />
        </div>
        <div>
          <label className="label">Dia venc.</label>
          <input name="dueDay" type="number" min={1} max={28} defaultValue={10} className="input" />
        </div>
        <div className="md:col-span-6">
          <button className="btn">Cadastrar aluno</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Aluno</th>
              <th className="th">Categoria</th>
              <th className="th">Nasc.</th>
              <th className="th">Mensalidade</th>
              <th className="th">Responsáveis</th>
              <th className="th">Status</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-t">
                <td className="td font-semibold">{s.name}</td>
                <td className="td">{s.category ?? "—"}</td>
                <td className="td">{dateBR(s.birthDate)}</td>
                <td className="td">{brl(s.monthlyFeeCents)} · dia {s.dueDay}</td>
                <td className="td">{s.guardians.map((g) => g.guardian.name).join(", ") || "—"}</td>
                <td className="td">
                  <Badge tone={s.active ? "green" : "gray"}>{s.active ? "Ativo" : "Inativo"}</Badge>
                </td>
                <td className="td text-right">
                  <form action={toggleStudent}>
                    <input type="hidden" name="unitId" value={unit.id} />
                    <input type="hidden" name="id" value={s.id} />
                    <button className="btn-ghost">{s.active ? "Inativar" : "Reativar"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && <Empty>Nenhum aluno cadastrado.</Empty>}
      </div>
    </>
  );
}
