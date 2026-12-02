import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";
import { prisma } from "./db";

export const COOKIE = "ab_session";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me");

export function homeFor(u: { role: Role; unitId: string | null }) {
  if (u.role === "MASTER") return "/admin";
  if (u.role === "UNIT_ADMIN" && u.unitId) return `/admin/${u.unitId}`;
  return "/responsavel";
}

export async function createSession(u: { id: string; role: Role; unitId: string | null }) {
  const token = await new SignJWT({ role: u.role, unitId: u.unitId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(u.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function destroySession() {
  cookies().delete(COOKIE);
}

/** Usuário logado (sempre revalidado no banco) ou null. */
export async function getUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.active) return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireUser(roles?: Role[]) {
  const user = await getUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect(homeFor(user));
  return user;
}

export async function requireMaster() {
  return requireUser(["MASTER"]);
}

/**
 * Regra central de isolamento: master acessa qualquer unidade;
 * administrador de unidade só acessa a própria.
 */
export async function requireUnitAccess(unitId: string) {
  const user = await requireUser(["MASTER", "UNIT_ADMIN"]);
  if (user.role === "UNIT_ADMIN" && user.unitId !== unitId) redirect(homeFor(user));
  const unit = await prisma.unit.findUnique({ where: { id: unitId } });
  if (!unit) redirect(homeFor(user));
  return { user, unit };
}

/** Responsável logado + unidade dele. */
export async function requireGuardian() {
  const user = await requireUser(["GUARDIAN"]);
  if (!user.unitId) redirect("/login");
  const unit = await prisma.unit.findUnique({ where: { id: user.unitId } });
  if (!unit) redirect("/login");
  return { user, unit };
}
