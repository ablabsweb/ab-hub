import Link from "next/link";
import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { brl, currentRef, refLabel } from "@/lib/format";
import { PageTitle, Stat } from "@/components/ui";

export default async function UnitDashboard({ params }: { params: { unitId: string } }) {
  const { unit, user } = await requireUnitAccess(params.unitId);
  const ref = currentRef();
  const [students, open, paid, unread, nextTournament] = await Promise.all([
    prisma.student.count({ where: { unitId: unit.id, active: true } }),
    prisma.payment.aggregate({
      where: { unitId: unit.id, status: "OPEN", dueDate: { lt: new Date() } },
      _sum: { amountCents: true },
      _count: true,
    }),
    prisma.payment.aggregate({
      where: { unitId: unit.id, status: "PAID", reference: ref },
      _sum: { amountCents: true },
    }),
    prisma.message.count({ where: { unitId: unit.id, readAt: null } }),
    prisma.tournament.findFirst({
      where: { unitId: unit.id, date: { gte: new Date() } },
      orderBy: { date: "asc" },
    }),
  ]);
  const b = `/admin/${unit.id}`;

  return (
    <>
      {user.role === "MASTER" && (
        <Link href="/admin" className="mb-3 inline-block text-sm text-ab-red">
          ← Todas as unidades
        </Link>
      )}
      <PageTitle title={unit.name} sub={`Resumo — ${refLabel(ref)}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Alunos ativos" value={students} />
        <Stat label="Em atraso" value={brl(open._sum.amountCents ?? 0)} tone="red" />
        <Stat label="Recebido no mês" value={brl(paid._sum.amountCents ?? 0)} tone="green" />
        <Stat label="Recados novos" value={unread} />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card">
          <p className="label">Mensalidades vencidas</p>
          <p className="text-sm">{open._count} em aberto com vencimento passado.</p>
          <Link href={`${b}/mensalidades?status=OPEN`} className="btn mt-3">
            Ver mensalidades
          </Link>
        </div>
        <div className="card">
          <p className="label">Próximo campeonato</p>
          {nextTournament ? (
            <p className="text-sm font-semibold">{nextTournament.name}</p>
          ) : (
            <p className="text-sm text-gray-500">Nenhum agendado.</p>
          )}
          <Link href={`${b}/campeonatos`} className="btn-dark mt-3">
            Campeonatos
          </Link>
        </div>
      </div>
      <p className="mt-6 text-xs text-gray-500">
        Venda de uniformes:{" "}
        {unit.uniformSales === "MASTER"
          ? "pelo sistema (pedidos vão para o adm master)."
          : "física, feita pela própria unidade."}
      </p>
    </>
  );
}
