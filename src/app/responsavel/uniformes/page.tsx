import { requireGuardian } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createOrder } from "@/actions/guardian";
import { brl, dateTimeBR } from "@/lib/format";
import { Alert, Badge, Empty, PageTitle } from "@/components/ui";

const LABEL = { NEW: "Recebido", PAID: "Pago", DELIVERED: "Entregue", CANCELED: "Cancelado" } as const;

export default async function UniformesResponsavel({
  searchParams,
}: {
  searchParams: { ok?: string; erro?: string };
}) {
  const { user, unit } = await requireGuardian();

  // Venda física: o sistema não recebe pedidos.
  if (unit.uniformSales !== "MASTER") {
    return (
      <>
        <PageTitle title="Uniformes" />
        <div className="card">
          <p className="text-sm">
            Os uniformes da <strong>{unit.name}</strong> são adquiridos presencialmente na unidade. Procure a gestão para
            ver modelos, tamanhos e valores.
          </p>
        </div>
      </>
    );
  }

  const links = await prisma.studentGuardian.findMany({
    where: { guardianId: user.id },
    include: { student: true },
  });
  const [catalog, orders] = await Promise.all([
    prisma.uniformItem.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.uniformOrder.findMany({
      where: { guardianId: user.id },
      orderBy: { createdAt: "desc" },
      include: { student: true, items: true },
    }),
  ]);

  return (
    <>
      <PageTitle title="Uniformes" sub="Faça seu pedido pelo sistema." />
      {searchParams.ok && <Alert tone="green">Pedido enviado! Entraremos em contato.</Alert>}
      {searchParams.erro === "vazio" && <Alert>Informe a quantidade de pelo menos um item.</Alert>}

      <form action={createOrder} className="card mb-8 space-y-4">
        <div>
          <label className="label">Aluno</label>
          <select name="studentId" required className="input">
            {links.map((l) => (
              <option key={l.studentId} value={l.studentId}>
                {l.student.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          {catalog.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-3 border-t pt-2">
              <div className="min-w-48 flex-1">
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-gray-500">{brl(c.priceCents)}</p>
              </div>
              <select name={`size_${c.id}`} className="input !w-24">
                {c.sizes.split(",").map((s) => (
                  <option key={s}>{s.trim()}</option>
                ))}
              </select>
              <input name={`qty_${c.id}`} type="number" min={0} max={20} defaultValue={0} className="input !w-20" />
            </div>
          ))}
          {catalog.length === 0 && <Empty>Catálogo ainda não disponível.</Empty>}
        </div>
        <div>
          <label className="label">Observações</label>
          <input name="note" className="input" />
        </div>
        <button className="btn" disabled={links.length === 0 || catalog.length === 0}>
          Enviar pedido
        </button>
      </form>

      <h2 className="mb-2 font-display font-bold">Meus pedidos</h2>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="card">
            <div className="flex justify-between">
              <p className="font-semibold">
                #{o.number} · {o.student.name}
              </p>
              <Badge tone={o.status === "DELIVERED" ? "green" : o.status === "CANCELED" ? "gray" : "amber"}>
                {LABEL[o.status]}
              </Badge>
            </div>
            <p className="text-xs text-gray-500">{dateTimeBR(o.createdAt)}</p>
            <ul className="mt-2 text-sm">
              {o.items.map((i) => (
                <li key={i.id}>
                  {i.qty}× {i.name} — {i.size} — {brl(i.priceCents * i.qty)}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {orders.length === 0 && <Empty>Nenhum pedido feito.</Empty>}
      </div>
    </>
  );
}
