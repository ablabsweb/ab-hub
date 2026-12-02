import { requireGuardian } from "@/lib/auth";
import { Shell } from "@/components/Shell";

export default async function ResponsavelLayout({ children }: { children: React.ReactNode }) {
  const { user, unit } = await requireGuardian();
  return (
    <Shell
      userName={user.name}
      context={unit.name}
      nav={[
        { href: "/responsavel", label: "Início", exact: true },
        { href: "/responsavel/mensalidades", label: "Mensalidades" },
        { href: "/responsavel/treinos", label: "Dias de treino" },
        { href: "/responsavel/avisos", label: "Avisos e campeonatos" },
        { href: "/responsavel/recados", label: "Recados" },
        { href: "/responsavel/uniformes", label: "Uniformes" },
      ]}
    >
      {children}
    </Shell>
  );
}
