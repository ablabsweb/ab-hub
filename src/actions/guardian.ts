"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireGuardian } from "@/lib/auth";
import { str } from "@/lib/format";

async function myStudentIds(guardianId: string) {
  const links = await prisma.studentGuardian.findMany({ where: { guardianId } });
  return links.map((l) => l.studentId);
}

export async function sendMessage(formData: FormData) {
  const { user, unit } = await requireGuardian();
  const subject = str(formData.get("subject"));
  const body = str(formData.get("body"));
  if (!subject || !body) return;
  await prisma.message.create({
    data: { unitId: unit.id, guardianId: user.id, subject, body },
  });
  revalidatePath("/responsavel/recados");
}

export async function confirmTournament(formData: FormData) {
  const { user, unit } = await requireGuardian();
  const tournamentId = str(formData.get("tournamentId"));
  const studentId = str(formData.get("studentId"));
  const presence = str(formData.get("presence")) === "YES" ? "YES" : "NO";
  const [t, mine] = await Promise.all([
    prisma.tournament.findFirst({ where: { id: tournamentId, unitId: unit.id } }),
    myStudentIds(user.id),
  ]);
  if (!t || !mine.includes(studentId)) return;
  await prisma.tournamentConfirmation.upsert({
    where: { tournamentId_studentId: { tournamentId, studentId } },
    update: { presence, guardianId: user.id },
    create: { tournamentId, studentId, guardianId: user.id, presence },
  });
  revalidatePath("/responsavel/avisos");
}

export async function createOrder(formData: FormData) {
  const { user, unit } = await requireGuardian();
  // Só existe pedido pelo sistema quando a unidade está configurada com venda pelo adm master.
  if (unit.uniformSales !== "MASTER") redirect("/responsavel/uniformes");

  const studentId = str(formData.get("studentId"));
  if (!(await myStudentIds(user.id)).includes(studentId)) return;

  const catalog = await prisma.uniformItem.findMany({ where: { active: true } });
  const items = catalog
    .map((c) => ({
      name: c.name,
      priceCents: c.priceCents,
      size: str(formData.get(`size_${c.id}`)) || c.sizes.split(",")[0],
      qty: Math.min(20, Math.max(0, Number(formData.get(`qty_${c.id}`)) || 0)),
    }))
    .filter((i) => i.qty > 0);
  if (items.length === 0) redirect("/responsavel/uniformes?erro=vazio");

  await prisma.uniformOrder.create({
    data: {
      unitId: unit.id,
      guardianId: user.id,
      studentId,
      note: str(formData.get("note")) || null,
      items: { create: items },
    },
  });
  redirect("/responsavel/uniformes?ok=1");
}
