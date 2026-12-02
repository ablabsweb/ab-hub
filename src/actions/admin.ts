"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUnitAccess } from "@/lib/auth";
import { str, toCents } from "@/lib/format";

const base = (unitId: string) => `/admin/${unitId}`;

// ---------- Alunos ----------
export async function createStudent(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const name = str(formData.get("name"));
  if (!name) return;
  const birth = str(formData.get("birthDate"));
  await prisma.student.create({
    data: {
      unitId,
      name,
      birthDate: birth ? new Date(birth) : null,
      category: str(formData.get("category")) || null,
      monthlyFeeCents: toCents(formData.get("monthlyFee")),
      dueDay: Math.min(28, Math.max(1, Number(formData.get("dueDay")) || 10)),
    },
  });
  revalidatePath(`${base(unitId)}/alunos`);
}

export async function toggleStudent(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const id = str(formData.get("id"));
  const s = await prisma.student.findFirst({ where: { id, unitId } });
  if (!s) return;
  await prisma.student.update({ where: { id }, data: { active: !s.active } });
  revalidatePath(`${base(unitId)}/alunos`);
}

// ---------- Responsáveis ----------
export async function createGuardian(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  const name = str(formData.get("name"));
  if (!name || !email || password.length < 6) redirect(`${base(unitId)}/responsaveis?erro=dados`);
  if (await prisma.user.findUnique({ where: { email } })) {
    redirect(`${base(unitId)}/responsaveis?erro=email`);
  }
  // só vincula alunos da própria unidade
  const studentIds = formData.getAll("studentIds").map(String);
  const valid = await prisma.student.findMany({
    where: { id: { in: studentIds }, unitId },
    select: { id: true },
  });
  await prisma.user.create({
    data: {
      name,
      email,
      phone: str(formData.get("phone")) || null,
      cpf: str(formData.get("cpf")) || null,
      passwordHash: await bcrypt.hash(password, 10),
      role: "GUARDIAN",
      unitId,
      students: { create: valid.map((s) => ({ studentId: s.id })) },
    },
  });
  revalidatePath(`${base(unitId)}/responsaveis`);
}

export async function linkStudent(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const guardianId = str(formData.get("guardianId"));
  const studentId = str(formData.get("studentId"));
  const [g, s] = await Promise.all([
    prisma.user.findFirst({ where: { id: guardianId, unitId, role: "GUARDIAN" } }),
    prisma.student.findFirst({ where: { id: studentId, unitId } }),
  ]);
  if (!g || !s) return;
  await prisma.studentGuardian.upsert({
    where: { studentId_guardianId: { studentId, guardianId } },
    update: {},
    create: { studentId, guardianId },
  });
  revalidatePath(`${base(unitId)}/responsaveis`);
}

export async function resetGuardianPassword(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const id = str(formData.get("id"));
  const password = str(formData.get("password"));
  if (password.length < 6) return;
  const g = await prisma.user.findFirst({ where: { id, unitId, role: "GUARDIAN" } });
  if (!g) return;
  await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  revalidatePath(`${base(unitId)}/responsaveis`);
}

// ---------- Mensalidades ----------
export async function generatePayments(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const ref = str(formData.get("reference")); // "2026-12"
  if (!/^\d{4}-\d{2}$/.test(ref)) return;
  const [y, m] = ref.split("-").map(Number);
  const students = await prisma.student.findMany({
    where: { unitId, active: true, monthlyFeeCents: { gt: 0 } },
  });
  await prisma.payment.createMany({
    data: students.map((s) => ({
      unitId,
      studentId: s.id,
      reference: ref,
      dueDate: new Date(Date.UTC(y, m - 1, s.dueDay, 12)),
      amountCents: s.monthlyFeeCents,
    })),
    skipDuplicates: true,
  });
  revalidatePath(`${base(unitId)}/mensalidades`);
}

export async function markPaid(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  const { user } = await requireUnitAccess(unitId);
  const id = str(formData.get("paymentId"));
  const method = str(formData.get("method")) || "Dinheiro";
  const p = await prisma.payment.findFirst({ where: { id, unitId } });
  if (!p || p.status !== "OPEN") return;
  await prisma.$transaction([
    prisma.payment.update({
      where: { id },
      data: { status: "PAID", paidAt: new Date(), method, paidById: user.id },
    }),
    prisma.receipt.create({ data: { paymentId: id } }),
  ]);
  revalidatePath(`${base(unitId)}/mensalidades`);
}

export async function cancelPayment(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const id = str(formData.get("paymentId"));
  const p = await prisma.payment.findFirst({ where: { id, unitId } });
  if (!p || p.status !== "OPEN") return;
  await prisma.payment.update({ where: { id }, data: { status: "CANCELED" } });
  revalidatePath(`${base(unitId)}/mensalidades`);
}

// ---------- Recados ----------
export async function replyMessage(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const id = str(formData.get("id"));
  const reply = str(formData.get("reply"));
  const m = await prisma.message.findFirst({ where: { id, unitId } });
  if (!m) return;
  await prisma.message.update({
    where: { id },
    data: { readAt: m.readAt ?? new Date(), ...(reply ? { reply, repliedAt: new Date() } : {}) },
  });
  revalidatePath(`${base(unitId)}/recados`);
}

// ---------- Avisos ----------
export async function createAnnouncement(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  const { user } = await requireUnitAccess(unitId);
  const title = str(formData.get("title"));
  const body = str(formData.get("body"));
  if (!title || !body) return;
  const kind = str(formData.get("kind"));
  await prisma.announcement.create({
    data: {
      unitId,
      authorId: user.id,
      title,
      body,
      kind: kind === "PROFESSOR" || kind === "CAMPEONATO" ? kind : "GERAL",
      teacher: str(formData.get("teacher")) || null,
    },
  });
  revalidatePath(`${base(unitId)}/avisos`);
}

export async function deleteAnnouncement(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  await prisma.announcement.deleteMany({ where: { id: str(formData.get("id")), unitId } });
  revalidatePath(`${base(unitId)}/avisos`);
}

// ---------- Campeonatos ----------
export async function createTournament(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  const { user } = await requireUnitAccess(unitId);
  const name = str(formData.get("name"));
  const date = str(formData.get("date"));
  if (!name || !date) return;
  const t = await prisma.tournament.create({
    data: {
      unitId,
      name,
      date: new Date(date),
      location: str(formData.get("location")) || null,
      category: str(formData.get("category")) || null,
      description: str(formData.get("description")) || null,
    },
  });
  // avisa os responsáveis automaticamente
  await prisma.announcement.create({
    data: {
      unitId,
      authorId: user.id,
      kind: "CAMPEONATO",
      title: `Campeonato: ${t.name}`,
      body: `Confirme a presença do aluno na área de avisos. ${t.description ?? ""}`.trim(),
    },
  });
  revalidatePath(`${base(unitId)}/campeonatos`);
}

export async function deleteTournament(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  await prisma.tournament.deleteMany({ where: { id: str(formData.get("id")), unitId } });
  revalidatePath(`${base(unitId)}/campeonatos`);
}

// ---------- Dias de treino ----------
export async function createTraining(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  const category = str(formData.get("category"));
  if (!category) return;
  await prisma.trainingSlot.create({
    data: {
      unitId,
      category,
      weekday: Number(formData.get("weekday")) || 0,
      startTime: str(formData.get("startTime")) || "18:00",
      endTime: str(formData.get("endTime")) || "19:00",
      location: str(formData.get("location")) || null,
      teacher: str(formData.get("teacher")) || null,
    },
  });
  revalidatePath(`${base(unitId)}/treinos`);
}

export async function deleteTraining(formData: FormData) {
  const unitId = str(formData.get("unitId"));
  await requireUnitAccess(unitId);
  await prisma.trainingSlot.deleteMany({ where: { id: str(formData.get("id")), unitId } });
  revalidatePath(`${base(unitId)}/treinos`);
}
