import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.SEED_MASTER_EMAIL || "master@abhub.com.br").toLowerCase();
  const password = process.env.SEED_MASTER_PASSWORD || "trocar123";
  const name = process.env.SEED_MASTER_NAME || "Adm Master";

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: "MASTER",
    },
  });

  if ((await prisma.uniformItem.count()) === 0) {
    await prisma.uniformItem.createMany({
      data: [
        { name: "Camisa de jogo", priceCents: 8900 },
        { name: "Short", priceCents: 5900 },
        { name: "Kit completo (camisa + short + meião)", priceCents: 17900 },
      ],
    });
  }

  console.log(`Adm master pronto: ${email}`);
}

main().finally(() => prisma.$disconnect());
