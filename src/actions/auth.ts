"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession, homeFor, requireUser } from "@/lib/auth";
import { str } from "@/lib/format";

export async function login(formData: FormData) {
  const email = str(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) {
    redirect("/login?erro=1");
  }
  await createSession(user);
  redirect(homeFor(user));
}

export async function logout() {
  destroySession();
  redirect("/login");
}

export async function changePassword(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  if (next.length < 6) redirect("/conta?erro=curta");
  if (!(await bcrypt.compare(current, user.passwordHash))) redirect("/conta?erro=atual");
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  redirect("/conta?ok=1");
}
