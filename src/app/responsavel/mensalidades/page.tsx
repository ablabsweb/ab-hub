import { requireGuardian } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { brl, dateBR, refLabel } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

export default async function MensalidadesResponsavel() {
  const { user } = await requireGuardian();
  const studentIds = (await prisma.studentGuardian.findMany({ where: { guardianId: user.id } })).map(
    (l) => l.studentId
  );
  const payments = await prisma.payment.findMany({
    where: { studentId: { in: studentIds }, status: { in: ["OPEN", "PAID"] } },
    orderBy: { dueDate: "desc" },
    include: { student: true },
    take: 100,
  });
  const now = new Date();
  const open = payments.filter((p) => p.status === "OPEN");
  const paid = payments.filter((p) => p.status === "PAID");

  const Table = ({ rows, isOpen }: { rows: typeof payments; isOpen: boolean }) => (
    <div className="card overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            <th className="th">Aluno</th>
            <th className="th">Referência</th>
            <th className="th">Vencimento</th>
            <th className="th">Valor</th>
            <th className="th">{isOpen ? "Situação" : "Pago em"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="td font-semibold">{p.student.name}</td>
              <td className="td">{refLabel(p.reference)}</td>
              <td className="td">{dateBR(p.dueDate)}</td>
              <td className="td">{brl(p.amountCents)}</td>
              <td className="td">
                {isOpen ? (
                  <Badge tone={p.dueDate < now ? "red" : "amber"}>{p.dueDate < now ? "Em atraso" : "A vencer"}</Badge>
                ) : (
                  <span className="text-sm">
                    {dateBR(p.paidAt)} · {p.method}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <Empty>Nada por aqui.</Empty>}
    </div>
  );

  return (
    <>
      <PageTitle title="Mensalidades" sub="A baixa é registrada pela gestão da unidade." />
      <h2 className="mb-2 font-display font-bold">Em aberto</h2>
      <Table rows={open} isOpen />
      <h2 className="mb-2 mt-8 font-display font-bold">Pagas</h2>
      <Table rows={paid} isOpen={false} />
    </>
  );
}
