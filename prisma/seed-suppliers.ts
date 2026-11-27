
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing from .env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const supplierData = [
  {
    name: "Demo Copper Supply Co.",
    contactPerson: "Demo Contact One",
    phone: "0000000001",
    email: "copper@example.test",
    address: "Demo Industrial Area",
    city: "Jaipur",
    state: "Rajasthan",
    postalCode: "000001",
    materials: ["copper"],
  },
  {
    name: "Demo Aluminium Traders",
    contactPerson: "Demo Contact Two",
    phone: "0000000002",
    email: "aluminium@example.test",
    address: "Demo Industrial Area",
    city: "Delhi",
    state: "Delhi",
    postalCode: "000002",
    materials: ["aluminium"],
  },
  {
    name: "Demo Electrical Materials",
    contactPerson: "Demo Contact Three",
    phone: "0000000003",
    email: "electrical@example.test",
    address: "Demo Trade Centre",
    city: "Gurugram",
    state: "Haryana",
    postalCode: "000003",
    materials: ["copper", "aluminium"],
  },
  {
    name: "Demo Industrial Suppliers",
    contactPerson: "Demo Contact Four",
    phone: "0000000004",
    email: "industrial@example.test",
    address: "Demo Supply Park",
    city: "Faridabad",
    state: "Haryana",
    postalCode: "000004",
    materials: ["copper", "aluminium"],
  },
];

async function main() {
  const materials = await prisma.wireMaterial.findMany();

  const materialIds = Object.fromEntries(
    materials.map((material) => [material.slug, material.id])
  );

  if (!materialIds.copper || !materialIds.aluminium) {
    throw new Error(
      "Copper and Aluminium materials must exist before seeding suppliers. Run your existing wire catalogue seed first."
    );
  }

  for (const data of supplierData) {
    const supplier = await prisma.supplier.upsert({
      where: { name: data.name },
      update: {
        contactPerson: data.contactPerson,
        phone: data.phone,
        email: data.email,
        address: data.address,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        status: "ACTIVE",
      },
      create: {
        name: data.name,
        contactPerson: data.contactPerson,
        phone: data.phone,
        email: data.email,
        address: data.address,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        status: "ACTIVE",
      },
    });

    for (const slug of data.materials) {
      await prisma.supplierMaterial.upsert({
        where: {
          supplierId_materialId: {
            supplierId: supplier.id,
            materialId: materialIds[slug],
          },
        },
        update: {},
        create: {
          supplierId: supplier.id,
          materialId: materialIds[slug],
        },
      });
    }
  }

  console.log("Supplier seed completed.");

  const suppliers = await prisma.supplier.findMany({
    include: {
      suppliedMaterials: {
        include: { material: true },
      },
    },
  });

  console.log(
    suppliers.map((supplier) => ({
      name: supplier.name,
      materials: supplier.suppliedMaterials.map(
        (item) => item.material.name
      ),
    }))
  );
}

main()
  .catch((error) => {
    console.error("Supplier seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
