import { requireGuardian } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendMessage } from "@/actions/guardian";
import { dateTimeBR } from "@/lib/format";
import { Empty, PageTitle } from "@/components/ui";

export default async function RecadosResponsavel() {
  const { user } = await requireGuardian();
  const messages = await prisma.message.findMany({
    where: { guardianId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <PageTitle title="Recados" sub="Envie um recado para a gestão da unidade." />
      <form action={sendMessage} className="card mb-8 space-y-4">
        <div>
          <label className="label">Assunto</label>
          <input name="subject" required className="input" />
        </div>
        <div>
          <label className="label">Mensagem</label>
          <textarea name="body" required rows={4} className="input" />
        </div>
        <button className="btn">Enviar recado</button>
      </form>

      <div className="space-y-3">
        {messages.map((m) => (
          <div key={m.id} className="card">
            <p className="font-semibold">{m.subject}</p>
            <p className="text-xs text-gray-500">{dateTimeBR(m.createdAt)}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{m.body}</p>
            {m.reply && (
              <p className="mt-3 rounded-lg bg-ab-light p-3 text-sm">
                <strong>Resposta da gestão:</strong> {m.reply}
              </p>
            )}
          </div>
        ))}
        {messages.length === 0 && <Empty>Você ainda não enviou recados.</Empty>}
      </div>
    </>
  );
}
