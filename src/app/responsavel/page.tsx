import Link from "next/link";
import { requireGuardian } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { brl, dateBR } from "@/lib/format";
import { PageTitle, Stat } from "@/components/ui";

export default async function ResponsavelHome() {
  const { user, unit } = await requireGuardian();
  const studentIds = (await prisma.studentGuardian.findMany({ where: { guardianId: user.id } })).map(
    (l) => l.studentId
  );
  const [students, open, nextTournament] = await Promise.all([
    prisma.student.findMany({ where: { id: { in: studentIds } }, orderBy: { name: "asc" } }),
    prisma.payment.aggregate({
      where: { studentId: { in: studentIds }, status: "OPEN" },
      _sum: { amountCents: true },
      _count: true,
    }),
    prisma.tournament.findFirst({
      where: { unitId: unit.id, date: { gte: new Date() } },
      orderBy: { date: "asc" },
    }),
  ]);

  return (
    <>
      <PageTitle title={`Olá, ${user.name.split(" ")[0]}!`} sub={unit.name} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Alunos" value={students.length} />
        <Stat label="Mensalidades em aberto" value={open._count} tone={open._count ? "red" : "green"} />
        <Stat label="Valor em aberto" value={brl(open._sum.amountCents ?? 0)} />
      </div>
      <div className="card mt-6">
        <p className="label">Seus alunos</p>
        <p className="text-sm">{students.map((s) => s.name + (s.category ? ` (${s.category})` : "")).join(", ") || "Nenhum aluno vinculado ainda."}</p>
      </div>
      {nextTournament && (
        <div className="card mt-4">
          <p className="label">Próximo campeonato</p>
          <p className="font-semibold">{nextTournament.name}</p>
          <p className="text-sm text-gray-500">{dateBR(nextTournament.date)}</p>
          <Link href="/responsavel/avisos" className="btn mt-3">
            Confirmar presença
          </Link>
        </div>
      )}
    </>
  );
}
