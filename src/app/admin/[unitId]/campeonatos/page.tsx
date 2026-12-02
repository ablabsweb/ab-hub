import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createTournament, deleteTournament } from "@/actions/admin";
import { dateBR } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

export default async function CampeonatosPage({ params }: { params: { unitId: string } }) {
  const { unit } = await requireUnitAccess(params.unitId);
  const tournaments = await prisma.tournament.findMany({
    where: { unitId: unit.id },
    orderBy: { date: "desc" },
    include: { confirmations: { include: { student: true } } },
  });

  return (
    <>
      <PageTitle
        title="Campeonatos"
        sub="Ao criar, um aviso é publicado automaticamente e os responsáveis confirmam a presença."
      />
      <form action={createTournament} className="card mb-8 grid gap-4 md:grid-cols-4">
        <input type="hidden" name="unitId" value={unit.id} />
        <div className="md:col-span-2">
          <label className="label">Nome</label>
          <input name="name" required className="input" />
        </div>
        <div>
          <label className="label">Data</label>
          <input name="date" type="date" required className="input" />
        </div>
        <div>
          <label className="label">Categoria</label>
          <input name="category" className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Local</label>
          <input name="location" className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Detalhes</label>
          <input name="description" className="input" />
        </div>
        <div className="md:col-span-4">
          <button className="btn">Criar campeonato</button>
        </div>
      </form>

      <div className="space-y-4">
        {tournaments.map((t) => {
          const yes = t.confirmations.filter((c) => c.presence === "YES");
          const no = t.confirmations.filter((c) => c.presence === "NO");
          return (
            <div key={t.id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display font-bold">{t.name}</p>
                  <p className="text-sm text-gray-500">
                    {dateBR(t.date)} {t.location && `· ${t.location}`} {t.category && `· ${t.category}`}
                  </p>
                </div>
                <form action={deleteTournament}>
                  <input type="hidden" name="unitId" value={unit.id} />
                  <input type="hidden" name="id" value={t.id} />
                  <button className="btn-ghost">Excluir</button>
                </form>
              </div>
              <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                <div>
                  <Badge tone="green">Confirmados ({yes.length})</Badge>
                  <p className="mt-1">{yes.map((c) => c.student.name).join(", ") || "—"}</p>
                </div>
                <div>
                  <Badge tone="red">Não vão ({no.length})</Badge>
                  <p className="mt-1">{no.map((c) => c.student.name).join(", ") || "—"}</p>
                </div>
              </div>
            </div>
          );
        })}
        {tournaments.length === 0 && <Empty>Nenhum campeonato cadastrado.</Empty>}
      </div>
    </>
  );
}
