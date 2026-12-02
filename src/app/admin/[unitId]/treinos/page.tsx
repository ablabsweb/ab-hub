import { requireUnitAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createTraining, deleteTraining } from "@/actions/admin";
import { WEEKDAYS } from "@/lib/format";
import { Empty, PageTitle } from "@/components/ui";

export default async function TreinosPage({ params }: { params: { unitId: string } }) {
  const { unit } = await requireUnitAccess(params.unitId);
  const slots = await prisma.trainingSlot.findMany({
    where: { unitId: unit.id },
    orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
  });

  return (
    <>
      <PageTitle title="Dias de treino" sub="Os responsáveis veem estes horários no painel deles." />
      <form action={createTraining} className="card mb-8 grid gap-4 md:grid-cols-6">
        <input type="hidden" name="unitId" value={unit.id} />
        <div>
          <label className="label">Categoria</label>
          <input name="category" required placeholder="Sub-9" className="input" />
        </div>
        <div>
          <label className="label">Dia</label>
          <select name="weekday" defaultValue={1} className="input">
            {WEEKDAYS.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Início</label>
          <input name="startTime" type="time" defaultValue="18:00" className="input" />
        </div>
        <div>
          <label className="label">Fim</label>
          <input name="endTime" type="time" defaultValue="19:00" className="input" />
        </div>
        <div>
          <label className="label">Local</label>
          <input name="location" className="input" />
        </div>
        <div>
          <label className="label">Professor</label>
          <input name="teacher" className="input" />
        </div>
        <div className="md:col-span-6">
          <button className="btn">Adicionar horário</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Dia</th>
              <th className="th">Horário</th>
              <th className="th">Categoria</th>
              <th className="th">Local</th>
              <th className="th">Professor</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {slots.map((s) => (
              <tr key={s.id} className="border-t">
                <td className="td font-semibold">{WEEKDAYS[s.weekday]}</td>
                <td className="td">
                  {s.startTime} – {s.endTime}
                </td>
                <td className="td">{s.category}</td>
                <td className="td">{s.location ?? "—"}</td>
                <td className="td">{s.teacher ?? "—"}</td>
                <td className="td text-right">
                  <form action={deleteTraining}>
                    <input type="hidden" name="unitId" value={unit.id} />
                    <input type="hidden" name="id" value={s.id} />
                    <button className="btn-ghost">Remover</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {slots.length === 0 && <Empty>Nenhum horário cadastrado.</Empty>}
      </div>
    </>
  );
}
