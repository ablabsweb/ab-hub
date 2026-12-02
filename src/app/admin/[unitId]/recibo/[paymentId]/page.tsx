import { notFound } from "next/navigation";
import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { brl, dateBR, refLabel } from "@/lib/format";
import { PrintButton } from "@/components/PrintButton";

export default async function ReciboPage({
  params,
}: {
  params: { unitId: string; paymentId: string };
}) {
  const { unit } = await requireUnitAccess(params.unitId);
  const p = await prisma.payment.findFirst({
    where: { id: params.paymentId, unitId: unit.id, status: "PAID" },
    include: {
      student: { include: { guardians: { include: { guardian: true } } } },
      receipt: true,
      paidBy: true,
    },
  });
  if (!p || !p.receipt) notFound();
  const payer = p.student.guardians[0]?.guardian.name ?? p.student.name;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="no-print mb-4">
        <PrintButton />
      </div>
      <div className="rounded-xl border-2 border-ab-black bg-white p-8">
        <div className="flex items-center justify-between border-b-2 border-ab-red pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="AB HUB" className="h-16 w-auto" />
          <div className="text-right">
            <p className="font-display text-xl font-extrabold">RECIBO Nº {String(p.receipt.number).padStart(6, "0")}</p>
            <p className="text-sm text-gray-500">{dateBR(p.paidAt)}</p>
          </div>
        </div>
        <p className="mt-6 text-lg font-bold">{brl(p.amountCents)}</p>
        <p className="mt-4 leading-relaxed">
          Recebemos de <strong>{payer}</strong> a importância de <strong>{brl(p.amountCents)}</strong>, referente à
          mensalidade de <strong>{refLabel(p.reference)}</strong> do aluno <strong>{p.student.name}</strong>
          {p.student.category ? ` (${p.student.category})` : ""}, na unidade <strong>{unit.name}</strong>.
        </p>
        <p className="mt-4 text-sm text-gray-600">
          Forma de pagamento: {p.method} · Baixa registrada por {p.paidBy?.name ?? "—"}
        </p>
        <div className="mt-14 border-t border-gray-400 pt-2 text-center text-sm text-gray-600">
          {unit.name} — AB HUB Gestão de Atividades
        </div>
      </div>
    </div>
  );
}
