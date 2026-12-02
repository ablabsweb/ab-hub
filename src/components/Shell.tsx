import Link from "next/link";
import { logout } from "@/actions/auth";
import { NavLink } from "./NavLink";

export type NavItem = { href: string; label: string; exact?: boolean };

export function Shell({
  nav,
  userName,
  context,
  children,
}: {
  nav: NavItem[];
  userName: string;
  context?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="no-print bg-ab-black p-4 md:w-60 md:shrink-0">
        <Link href="/" className="mb-4 block rounded-lg bg-white p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="AB HUB" className="mx-auto h-14 w-auto" />
        </Link>
        {context && (
          <p className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {context}
          </p>
        )}
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {nav.map((n) => (
            <NavLink key={n.href} {...n} />
          ))}
        </nav>
        <div className="mt-6 border-t border-white/10 pt-4 text-sm text-gray-300">
          <p className="truncate font-medium text-white">{userName}</p>
          <Link href="/conta" className="mr-3 text-xs text-gray-400 hover:text-white">
            Minha conta
          </Link>
          <form action={logout} className="inline">
            <button className="text-xs text-gray-400 hover:text-ab-red">Sair</button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
