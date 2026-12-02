import { requireGuardian } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { confirmTournament } from "@/actions/guardian";
import { dateBR, dateTimeBR } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

const KIND = { PROFESSOR: "Professor", CAMPEONATO: "Campeonato", GERAL: "Geral" } as const;

export default async function AvisosResponsavel() {
  const { user, unit } = await requireGuardian();
  const links = await prisma.studentGuardian.findMany({
    where: { guardianId: user.id },
    include: { student: true },
  });
  const students = links.map((l) => l.student);
  const studentIds = students.map((s) => s.id);

  const [announcements, tournaments] = await Promise.all([
    prisma.announcement.findMany({ where: { unitId: unit.id }, orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.tournament.findMany({
      where: { unitId: unit.id, date: { gte: new Date(Date.now() - 86400000) } },
      orderBy: { date: "asc" },
      include: { confirmations: { where: { studentId: { in: studentIds } } } },
    }),
  ]);

  return (
    <>
      <PageTitle title="Avisos e campeonatos" />

      <h2 className="mb-2 font-display font-bold">Próximos campeonatos</h2>
      <div className="mb-8 space-y-3">
        {tournaments.map((t) => (
          <div key={t.id} className="card">
            <p className="font-display font-bold">{t.name}</p>
            <p className="text-sm text-gray-500">
              {dateBR(t.date)} {t.location && `· ${t.location}`} {t.category && `· ${t.category}`}
            </p>
            {t.description && <p className="mt-1 text-sm">{t.description}</p>}
            <div className="mt-3 space-y-2">
              {students.map((s) => {
                const c = t.confirmations.find((x) => x.studentId === s.id);
                return (
                  <form key={s.id} action={confirmTournament} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="tournamentId" value={t.id} />
                    <input type="hidden" name="studentId" value={s.id} />
                    <span className="min-w-32 text-sm font-semibold">{s.name}</span>
                    <button name="presence" value="YES" className={c?.presence === "YES" ? "btn" : "btn-ghost"}>
                      Vai participar
                    </button>
                    <button name="presence" value="NO" className={c?.presence === "NO" ? "btn-dark" : "btn-ghost"}>
                      Não vai
                    </button>
                    {c && <Badge tone={c.presence === "YES" ? "green" : "gray"}>Respondido</Badge>}
                  </form>
                );
              })}
            </div>
          </div>
        ))}
        {tournaments.length === 0 && <Empty>Nenhum campeonato agendado.</Empty>}
      </div>

      <h2 className="mb-2 font-display font-bold">Avisos</h2>
      <div className="space-y-3">
        {announcements.map((a) => (
          <div key={a.id} className="card">
            <Badge tone={a.kind === "CAMPEONATO" ? "blue" : a.kind === "PROFESSOR" ? "amber" : "gray"}>
              {KIND[a.kind]}
            </Badge>
            <p className="mt-1 font-semibold">{a.title}</p>
            <p className="text-xs text-gray-500">
              {dateTimeBR(a.createdAt)} {a.teacher && `· Prof. ${a.teacher}`}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{a.body}</p>
          </div>
        ))}
        {announcements.length === 0 && <Empty>Nenhum aviso.</Empty>}
      </div>
    </>
  );
}
