import { requireMaster } from "@/lib/auth";
import { Shell } from "@/components/Shell";

export default async function MasterLayout({ children }: { children: React.ReactNode }) {
  const user = await requireMaster();
  return (
    <Shell
      userName={user.name}
      context="Adm Master"
      nav={[
        { href: "/admin", label: "Unidades", exact: true },
        { href: "/master/pedidos", label: "Pedidos de uniforme" },
        { href: "/master/uniformes", label: "Catálogo de uniformes" },
      ]}
    >
      {children}
    </Shell>
  );
}
