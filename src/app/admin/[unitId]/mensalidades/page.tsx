import Link from "next/link";
import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cancelPayment, generatePayments, markPaid } from "@/actions/admin";
import { brl, currentRef, dateBR, refLabel } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

const TONE = { OPEN: "amber", PAID: "green", CANCELED: "gray" } as const;
const LABEL = { OPEN: "Em aberto", PAID: "Pago", CANCELED: "Cancelada" } as const;

export default async function MensalidadesPage({
  params,
  searchParams,
}: {
  params: { unitId: string };
  searchParams: { status?: string; ref?: string };
}) {
  const { unit } = await requireUnitAccess(params.unitId);
  const status = ["OPEN", "PAID", "CANCELED"].includes(searchParams.status ?? "")
    ? (searchParams.status as "OPEN" | "PAID" | "CANCELED")
    : undefined;
  const ref = /^\d{4}-\d{2}$/.test(searchParams.ref ?? "") ? searchParams.ref! : undefined;

  const payments = await prisma.payment.findMany({
    where: {
      unitId: unit.id,
      ...(status ? { status } : {}),
      ...(ref ? { reference: ref } : {}),
    },
    orderBy: [{ dueDate: "desc" }, { student: { name: "asc" } }],
    include: { student: true, receipt: true },
    take: 300,
  });
  const b = `/admin/${unit.id}`;
  const now = new Date();

  return (
    <>
      <PageTitle title="Mensalidades" sub="Gere as cobranças do mês, dê baixa nos pagamentos e emita recibos." />

      <div className="card mb-6 flex flex-wrap items-end gap-6">
        <form action={generatePayments} className="flex items-end gap-2">
          <input type="hidden" name="unitId" value={unit.id} />
          <div>
            <label className="label">Gerar mensalidades do mês</label>
            <input name="reference" type="month" defaultValue={currentRef()} className="input" />
          </div>
          <button className="btn">Gerar</button>
        </form>
        <form className="flex items-end gap-2" method="get">
          <div>
            <label className="label">Mês</label>
            <input name="ref" type="month" defaultValue={ref} className="input" />
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status" defaultValue={status ?? ""} className="input">
              <option value="">Todos</option>
              <option value="OPEN">Em aberto</option>
              <option value="PAID">Pagos</option>
              <option value="CANCELED">Cancelados</option>
            </select>
          </div>
          <button className="btn-dark">Filtrar</button>
        </form>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Aluno</th>
              <th className="th">Referência</th>
              <th className="th">Vencimento</th>
              <th className="th">Valor</th>
              <th className="th">Status</th>
              <th className="th">Baixa</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => {
              const late = p.status === "OPEN" && p.dueDate < now;
              return (
                <tr key={p.id} className="border-t">
                  <td className="td font-semibold">{p.student.name}</td>
                  <td className="td">{refLabel(p.reference)}</td>
                  <td className="td">{dateBR(p.dueDate)}</td>
                  <td className="td">{brl(p.amountCents)}</td>
                  <td className="td">
                    <Badge tone={late ? "red" : TONE[p.status]}>{late ? "Em atraso" : LABEL[p.status]}</Badge>
                  </td>
                  <td className="td">
                    {p.status === "OPEN" && (
                      <div className="flex flex-wrap gap-2">
                        <form action={markPaid} className="flex gap-1">
                          <input type="hidden" name="unitId" value={unit.id} />
                          <input type="hidden" name="paymentId" value={p.id} />
                          <select name="method" className="input !w-auto !py-1">
                            <option>Dinheiro</option>
                            <option>Pix</option>
                            <option>Cartão</option>
                            <option>Transferência</option>
                          </select>
                          <button className="btn !py-1">Dar baixa</button>
                        </form>
                        <form action={cancelPayment}>
                          <input type="hidden" name="unitId" value={unit.id} />
                          <input type="hidden" name="paymentId" value={p.id} />
                          <button className="btn-ghost">Cancelar</button>
                        </form>
                      </div>
                    )}
                    {p.status === "PAID" && (
                      <span className="text-xs text-gray-500">
                        {dateBR(p.paidAt)} · {p.method}{" "}
                        <Link href={`${b}/recibo/${p.id}`} target="_blank" className="ml-1 font-semibold text-ab-red">
                          Recibo
                        </Link>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {payments.length === 0 && <Empty>Nenhuma mensalidade encontrada.</Empty>}
      </div>
    </>
  );
}
