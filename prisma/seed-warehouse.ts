
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const warehouse = await prisma.warehouse.upsert({
    where: {
      code: "WH-001",
    },
    update: {},
    create: {
      name: "Main Warehouse",
      code: "WH-001",
      description: "Primary NEXAN inventory storage",
      city: "Jaipur",
      state: "Rajasthan",
      status: "ACTIVE",
    },
  });

  console.log("Warehouse ready:", warehouse.name);
}

main()
  .catch((error) => {
    console.error("Warehouse seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
