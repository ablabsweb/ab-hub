import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me");

// Primeira barreira (apenas sessão válida e papel). O isolamento por unidade
// é aplicado novamente no servidor em requireUnitAccess().
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("ab_session")?.value;
  let role: string | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret());
      role = String(payload.role);
    } catch {}
  }
  const login = NextResponse.redirect(new URL("/login", req.url));
  if (!role) return login;

  if (pathname.startsWith("/master") && role !== "MASTER") return login;
  if (pathname.startsWith("/admin") && role === "GUARDIAN") return login;
  if (pathname.startsWith("/responsavel") && role !== "GUARDIAN") return login;
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/master/:path*", "/responsavel/:path*", "/conta/:path*"],
};
