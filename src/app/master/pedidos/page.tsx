import { prisma } from "@/lib/db";
import { setOrderStatus } from "@/actions/master";
import { brl, dateTimeBR } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

const LABEL = { NEW: "Novo", PAID: "Pago", DELIVERED: "Entregue", CANCELED: "Cancelado" } as const;
const TONE = { NEW: "amber", PAID: "blue", DELIVERED: "green", CANCELED: "gray" } as const;

export default async function PedidosPage() {
  const orders = await prisma.uniformOrder.findMany({
    orderBy: { createdAt: "desc" },
    include: { unit: true, guardian: true, student: true, items: true },
    take: 200,
  });
  return (
    <>
      <PageTitle title="Pedidos de uniforme" sub="Pedidos feitos pelo sistema nas unidades com venda pelo adm master." />
      <div className="space-y-4">
        {orders.map((o) => {
          const total = o.items.reduce((s, i) => s + i.priceCents * i.qty, 0);
          return (
            <div key={o.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-display font-bold">
                    Pedido #{o.number} · {o.unit.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    Aluno: {o.student.name} · Responsável: {o.guardian.name} ({o.guardian.phone ?? o.guardian.email})
                  </p>
                  <p className="text-xs text-gray-400">{dateTimeBR(o.createdAt)}</p>
                </div>
                <Badge tone={TONE[o.status]}>{LABEL[o.status]}</Badge>
              </div>
              <ul className="mt-3 text-sm">
                {o.items.map((i) => (
                  <li key={i.id}>
                    {i.qty}× {i.name} — tam. {i.size} — {brl(i.priceCents * i.qty)}
                  </li>
                ))}
              </ul>
              {o.note && <p className="mt-2 text-sm italic text-gray-500">Obs.: {o.note}</p>}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">Total: {brl(total)}</p>
                <form action={setOrderStatus} className="flex gap-2">
                  <input type="hidden" name="id" value={o.id} />
                  <select name="status" defaultValue={o.status} className="input !w-auto !py-1">
                    {Object.entries(LABEL).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <button className="btn-ghost">Atualizar</button>
                </form>
              </div>
            </div>
          );
        })}
        {orders.length === 0 && <Empty>Nenhum pedido ainda.</Empty>}
      </div>
    </>
  );
}
