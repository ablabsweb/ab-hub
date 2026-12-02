import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createUnit, setUniformSales, toggleUnit } from "@/actions/master";
import { Alert, Badge, Empty, PageTitle } from "@/components/ui";

export default async function AdminHome({ searchParams }: { searchParams: { erro?: string } }) {
  const user = await requireUser(["MASTER", "UNIT_ADMIN"]);
  if (user.role === "UNIT_ADMIN") redirect(`/admin/${user.unitId}`);

  const units = await prisma.unit.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { students: true } } },
  });

  return (
    <>
      <PageTitle title="Unidades" sub="Escolas de futsal cadastradas e acesso a cada painel." />
      {searchParams.erro === "dados" && <Alert>Preencha todos os campos (senha com 6+ caracteres).</Alert>}
      {searchParams.erro === "email" && <Alert>Já existe um usuário com esse e-mail.</Alert>}

      <div className="card mb-8 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Unidade</th>
              <th className="th">Alunos</th>
              <th className="th">Venda de uniforme</th>
              <th className="th">Status</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {units.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="td font-semibold">
                  {u.name}
                  {u.city && <span className="block text-xs font-normal text-gray-500">{u.city}</span>}
                </td>
                <td className="td">{u._count.students}</td>
                <td className="td">
                  <form action={setUniformSales} className="flex items-center gap-2">
                    <input type="hidden" name="unitId" value={u.id} />
                    <select name="uniformSales" defaultValue={u.uniformSales} className="input !w-auto !py-1">
                      <option value="UNIT">Física (unidade)</option>
                      <option value="MASTER">Pelo sistema (master)</option>
                    </select>
                    <button className="btn-ghost">Salvar</button>
                  </form>
                </td>
                <td className="td">
                  <Badge tone={u.active ? "green" : "gray"}>{u.active ? "Ativa" : "Inativa"}</Badge>
                </td>
                <td className="td space-x-2 text-right">
                  <Link href={`/admin/${u.id}`} className="btn-dark">
                    Abrir painel
                  </Link>
                  <form action={toggleUnit} className="inline">
                    <input type="hidden" name="unitId" value={u.id} />
                    <button className="btn-ghost">{u.active ? "Desativar" : "Ativar"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {units.length === 0 && <Empty>Nenhuma unidade cadastrada ainda.</Empty>}
      </div>

      <h2 className="mb-3 font-display text-lg font-bold">Nova unidade</h2>
      <form action={createUnit} className="card grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Nome da unidade</label>
          <input name="name" required className="input" />
        </div>
        <div>
          <label className="label">Cidade</label>
          <input name="city" className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Venda de uniformes</label>
          <select name="uniformSales" className="input">
            <option value="UNIT">Física — feita pela unidade (sem pedido no sistema)</option>
            <option value="MASTER">Pelo sistema — pedidos caem para o adm master</option>
          </select>
        </div>
        <div>
          <label className="label">Administrador — nome</label>
          <input name="adminName" required className="input" />
        </div>
        <div>
          <label className="label">Administrador — e-mail</label>
          <input name="adminEmail" type="email" required className="input" />
        </div>
        <div>
          <label className="label">Senha inicial</label>
          <input name="adminPassword" type="text" required minLength={6} className="input" />
        </div>
        <div className="flex items-end">
          <button className="btn">Cadastrar unidade</button>
        </div>
      </form>
    </>
  );
}
