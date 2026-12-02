import { requireUser } from "@/lib/auth";
import { Shell } from "@/components/Shell";
import { prisma } from "@/lib/db";

// Layout para master e administrador de unidade.
// O menu muda conforme o papel; o acesso à unidade é validado em cada página/ação.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["MASTER", "UNIT_ADMIN"]);

  if (user.role === "MASTER") {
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

  const unit = user.unitId ? await prisma.unit.findUnique({ where: { id: user.unitId } }) : null;
  const b = `/admin/${user.unitId}`;
  return (
    <Shell
      userName={user.name}
      context={unit?.name}
      nav={[
        { href: b, label: "Início", exact: true },
        { href: `${b}/alunos`, label: "Alunos" },
        { href: `${b}/responsaveis`, label: "Responsáveis" },
        { href: `${b}/mensalidades`, label: "Mensalidades" },
        { href: `${b}/recados`, label: "Recados" },
        { href: `${b}/avisos`, label: "Avisos" },
        { href: `${b}/campeonatos`, label: "Campeonatos" },
        { href: `${b}/treinos`, label: "Dias de treino" },
      ]}
    >
      {children}
    </Shell>
  );
}
