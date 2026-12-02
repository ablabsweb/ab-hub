import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createAnnouncement, deleteAnnouncement } from "@/actions/admin";
import { dateTimeBR } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

const KIND = { PROFESSOR: "Professor", CAMPEONATO: "Campeonato", GERAL: "Geral" } as const;

export default async function AvisosPage({ params }: { params: { unitId: string } }) {
  const { unit } = await requireUnitAccess(params.unitId);
  const items = await prisma.announcement.findMany({
    where: { unitId: unit.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <>
      <PageTitle title="Avisos" sub="Comunicados dos professores e da gestão. Aparecem para todos os responsáveis da unidade." />
      <form action={createAnnouncement} className="card mb-8 grid gap-4 md:grid-cols-3">
        <input type="hidden" name="unitId" value={unit.id} />
        <div>
          <label className="label">Tipo</label>
          <select name="kind" className="input">
            <option value="PROFESSOR">Aviso do professor</option>
            <option value="GERAL">Aviso geral</option>
            <option value="CAMPEONATO">Campeonato</option>
          </select>
        </div>
        <div>
          <label className="label">Professor (se aplicável)</label>
          <input name="teacher" className="input" />
        </div>
        <div>
          <label className="label">Título</label>
          <input name="title" required className="input" />
        </div>
        <div className="md:col-span-3">
          <label className="label">Mensagem</label>
          <textarea name="body" required rows={4} className="input" />
        </div>
        <div className="md:col-span-3">
          <button className="btn">Publicar aviso</button>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Badge tone={a.kind === "CAMPEONATO" ? "blue" : a.kind === "PROFESSOR" ? "amber" : "gray"}>
                  {KIND[a.kind]}
                </Badge>
                <p className="mt-1 font-semibold">{a.title}</p>
                <p className="text-xs text-gray-500">
                  {dateTimeBR(a.createdAt)} {a.teacher && `· Prof. ${a.teacher}`}
                </p>
              </div>
              <form action={deleteAnnouncement}>
                <input type="hidden" name="unitId" value={unit.id} />
                <input type="hidden" name="id" value={a.id} />
                <button className="btn-ghost">Excluir</button>
              </form>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{a.body}</p>
          </div>
        ))}
        {items.length === 0 && <Empty>Nenhum aviso publicado.</Empty>}
      </div>
    </>
  );
}
