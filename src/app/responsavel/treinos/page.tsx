import { requireGuardian } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { WEEKDAYS } from "@/lib/format";
import { Empty, PageTitle } from "@/components/ui";

export default async function TreinosResponsavel() {
  const { unit } = await requireGuardian();
  const slots = await prisma.trainingSlot.findMany({
    where: { unitId: unit.id },
    orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
  });
  return (
    <>
      <PageTitle title="Dias de treino" />
      <div className="grid gap-3 sm:grid-cols-2">
        {slots.map((s) => (
          <div key={s.id} className="card">
            <p className="font-display font-bold">{WEEKDAYS[s.weekday]}</p>
            <p className="text-2xl font-extrabold text-ab-red">
              {s.startTime} – {s.endTime}
            </p>
            <p className="text-sm">
              {s.category}
              {s.location && ` · ${s.location}`}
              {s.teacher && ` · Prof. ${s.teacher}`}
            </p>
          </div>
        ))}
      </div>
      {slots.length === 0 && <Empty>A unidade ainda não cadastrou os horários.</Empty>}
    </>
  );
}
