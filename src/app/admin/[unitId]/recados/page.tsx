import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { replyMessage } from "@/actions/admin";
import { dateTimeBR } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

export default async function RecadosPage({ params }: { params: { unitId: string } }) {
  const { unit } = await requireUnitAccess(params.unitId);
  const messages = await prisma.message.findMany({
    where: { unitId: unit.id },
    orderBy: { createdAt: "desc" },
    include: { guardian: true },
    take: 200,
  });

  return (
    <>
      <PageTitle title="Recados dos responsáveis" />
      <div className="space-y-4">
        {messages.map((m) => (
          <div key={m.id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{m.subject}</p>
                <p className="text-xs text-gray-500">
                  {m.guardian.name} · {m.guardian.phone ?? m.guardian.email} · {dateTimeBR(m.createdAt)}
                </p>
              </div>
              {!m.readAt ? <Badge tone="amber">Novo</Badge> : m.reply ? <Badge tone="green">Respondido</Badge> : <Badge>Lido</Badge>}
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{m.body}</p>
            {m.reply && (
              <p className="mt-3 rounded-lg bg-ab-light p-3 text-sm">
                <strong>Resposta:</strong> {m.reply}
              </p>
            )}
            <form action={replyMessage} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="unitId" value={unit.id} />
              <input type="hidden" name="id" value={m.id} />
              <input name="reply" placeholder="Responder (opcional)" className="input !w-auto flex-1" />
              <button className="btn-dark">{m.readAt ? "Responder" : "Marcar como lido / responder"}</button>
            </form>
          </div>
        ))}
        {messages.length === 0 && <Empty>Nenhum recado recebido.</Empty>}
      </div>
    </>
  );
}
