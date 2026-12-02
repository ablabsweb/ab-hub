# AB HUB — Gestão de Atividades (escolas de futsal)

Next.js 14 (App Router) + Prisma + Postgres (Vercel/Neon) + Tailwind.

## Perfis e permissões

| Perfil | Acesso |
|---|---|
| **Adm master** (`MASTER`) | Todas as unidades, cadastro de unidades, catálogo e pedidos de uniforme |
| **Admin da unidade** (`UNIT_ADMIN`) | Somente a própria unidade: alunos, responsáveis, mensalidades (baixa + recibo), recados, avisos, campeonatos, dias de treino |
| **Responsável** (`GUARDIAN`) | Só os alunos vinculados: mensalidades (abertas/pagas), avisos, confirmação de campeonato, recados, dias de treino, uniformes |

O isolamento por unidade é aplicado em `src/lib/auth.ts` (`requireUnitAccess`) e repetido em todas as ações (`src/actions/admin.ts`).

### Uniformes
No cadastro da unidade o master define `uniformSales`:
- `MASTER`: o responsável faz o pedido pelo sistema e ele cai em **Pedidos de uniforme** do master.
- `UNIT`: venda física; o responsável só vê o aviso de que a compra é presencial na unidade.

## Rodando local

```bash
npm install
cp .env.example .env        # preencha DATABASE_URL, DATABASE_URL_UNPOOLED, AUTH_SECRET
npm run db:push             # cria as tabelas
npm run db:seed             # cria o adm master + catálogo inicial
npm run dev
```

## Deploy (Vercel)

1. Suba o projeto no GitHub e importe na Vercel.
2. Em **Storage**, crie/conecte o Postgres ao projeto (cria `DATABASE_URL` e `DATABASE_URL_UNPOOLED`).
3. Adicione `AUTH_SECRET` nas variáveis de ambiente.
4. Localmente: `vercel env pull .env` e depois `npm run db:push && npm run db:seed` para preparar o banco.

## Próximos passos sugeridos
Importação de alunos por planilha, cobrança via Pix/boleto, notificações por WhatsApp/e-mail, perfil "professor" com login próprio, relatórios financeiros, auditoria de baixas.
