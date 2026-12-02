import { prisma } from "@/lib/db";
import { createUniformItem, toggleUniformItem } from "@/actions/master";
import { brl } from "@/lib/format";
import { Badge, Empty, PageTitle } from "@/components/ui";

export default async function UniformesPage() {
  const items = await prisma.uniformItem.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageTitle
        title="Catálogo de uniformes"
        sub="Itens disponíveis para pedido pelos responsáveis das unidades com venda pelo sistema."
      />
      <div className="card mb-8 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Item</th>
              <th className="th">Preço</th>
              <th className="th">Tamanhos</th>
              <th className="th">Status</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-t">
                <td className="td font-semibold">{i.name}</td>
                <td className="td">{brl(i.priceCents)}</td>
                <td className="td">{i.sizes}</td>
                <td className="td">
                  <Badge tone={i.active ? "green" : "gray"}>{i.active ? "Ativo" : "Oculto"}</Badge>
                </td>
                <td className="td text-right">
                  <form action={toggleUniformItem}>
                    <input type="hidden" name="id" value={i.id} />
                    <button className="btn-ghost">{i.active ? "Ocultar" : "Reativar"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <Empty>Nenhum item cadastrado.</Empty>}
      </div>

      <h2 className="mb-3 font-display text-lg font-bold">Novo item</h2>
      <form action={createUniformItem} className="card grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="label">Nome</label>
          <input name="name" required className="input" />
        </div>
        <div>
          <label className="label">Preço (R$)</label>
          <input name="price" required placeholder="89,90" className="input" />
        </div>
        <div>
          <label className="label">Tamanhos</label>
          <input name="sizes" defaultValue="PP,P,M,G,GG" className="input" />
        </div>
        <div>
          <button className="btn">Adicionar</button>
        </div>
      </form>
    </>
  );
}
