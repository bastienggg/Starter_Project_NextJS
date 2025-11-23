import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Nettoyage optionnel
  // await prisma.user.deleteMany();

  // Exemples de données à créer
  // const user1 = await prisma.user.create({
  //   data: {
  //     email: "admin@example.com",
  //     name: "Admin User",
  //     role: "ADMIN",
  //   },
  // });

  // console.log("✅ Seed completed!");
  // console.log({ user1 });

  console.log(
    "⏭️  Seed skipped (no data to seed). Uncomment code in prisma/seed.ts to add data."
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
