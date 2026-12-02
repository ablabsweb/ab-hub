"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireMaster } from "@/lib/auth";
import { str, toCents } from "@/lib/format";

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createUnit(formData: FormData) {
  await requireMaster();
  const name = str(formData.get("name"));
  const adminName = str(formData.get("adminName"));
  const adminEmail = str(formData.get("adminEmail")).toLowerCase();
  const adminPassword = str(formData.get("adminPassword"));
  if (!name || !adminName || !adminEmail || adminPassword.length < 6) redirect("/admin?erro=dados");
  if (await prisma.user.findUnique({ where: { email: adminEmail } })) redirect("/admin?erro=email");

  let slug = slugify(name) || "unidade";
  if (await prisma.unit.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;

  // Define no cadastro quem vende uniforme: MASTER (pelo sistema) ou UNIT (venda física)
  const uniformSales = str(formData.get("uniformSales")) === "MASTER" ? "MASTER" : "UNIT";

  await prisma.unit.create({
    data: {
      name,
      slug,
      city: str(formData.get("city")) || null,
      uniformSales,
      users: {
        create: {
          name: adminName,
          email: adminEmail,
          passwordHash: await bcrypt.hash(adminPassword, 10),
          role: "UNIT_ADMIN",
        },
      },
    },
  });
  revalidatePath("/admin");
}

export async function setUniformSales(formData: FormData) {
  await requireMaster();
  const id = str(formData.get("unitId"));
  const uniformSales = str(formData.get("uniformSales")) === "MASTER" ? "MASTER" : "UNIT";
  await prisma.unit.update({ where: { id }, data: { uniformSales } });
  revalidatePath("/admin");
}

export async function toggleUnit(formData: FormData) {
  await requireMaster();
  const id = str(formData.get("unitId"));
  const u = await prisma.unit.findUnique({ where: { id } });
  if (!u) return;
  await prisma.unit.update({ where: { id }, data: { active: !u.active } });
  revalidatePath("/admin");
}

export async function createUniformItem(formData: FormData) {
  await requireMaster();
  const name = str(formData.get("name"));
  if (!name) return;
  await prisma.uniformItem.create({
    data: {
      name,
      priceCents: toCents(formData.get("price")),
      sizes: str(formData.get("sizes")) || "PP,P,M,G,GG",
    },
  });
  revalidatePath("/master/uniformes");
}

export async function toggleUniformItem(formData: FormData) {
  await requireMaster();
  const id = str(formData.get("id"));
  const it = await prisma.uniformItem.findUnique({ where: { id } });
  if (!it) return;
  await prisma.uniformItem.update({ where: { id }, data: { active: !it.active } });
  revalidatePath("/master/uniformes");
}

export async function setOrderStatus(formData: FormData) {
  await requireMaster();
  const id = str(formData.get("id"));
  const status = str(formData.get("status"));
  if (!["NEW", "PAID", "DELIVERED", "CANCELED"].includes(status)) return;
  await prisma.uniformOrder.update({ where: { id }, data: { status: status as any } });
  revalidatePath("/master/pedidos");
}
