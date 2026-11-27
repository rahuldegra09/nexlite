
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing from .env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

type ConfigurationInput = {
  coreLabel: string | null;
  sizes: number[];
};

async function main() {
  await prisma.$transaction(async (tx) => {
    // Delete only the wire catalogue, child tables first.
    await tx.wireSize.deleteMany();
    await tx.wireConfiguration.deleteMany();
    await tx.wireCategory.deleteMany();
    await tx.wireMaterial.deleteMany();

    async function addCategory(
      materialId: string,
      name: string,
      slug: string,
      sortOrder: number,
      configurations: ConfigurationInput[]
    ) {
      const category = await tx.wireCategory.create({
        data: {
          materialId,
          name,
          slug,
          sortOrder,
        },
      });

      for (const [index, config] of configurations.entries()) {
        const configuration = await tx.wireConfiguration.create({
          data: {
            categoryId: category.id,
            coreLabel: config.coreLabel,
            sortOrder: index + 1,
          },
        });

        if (config.sizes.length > 0) {
          await tx.wireSize.createMany({
            data: config.sizes.map((size, sizeIndex) => ({
              configurationId: configuration.id,
              sizeMm2: size,
              sortOrder: sizeIndex + 1,
            })),
          });
        }
      }
    }

    const copper = await tx.wireMaterial.create({
      data: {
        name: "Copper",
        slug: "copper",
        sortOrder: 1,
      },
    });

    const copperSizes = [0.75, 1.0, 1.5, 2.5, 4.0, 6.0];

    await addCategory(
      copper.id,
      "House Wire",
      "house-wire",
      1,
      [
        {
          coreLabel: null,
          sizes: copperSizes,
        },
      ]
    );

    await addCategory(
      copper.id,
      "Un Armoured Cable",
      "un-armoured-cable",
      2,
      ["2 core", "3 core", "4 core", "6 core", "12 core"].map(
        (coreLabel) => ({
          coreLabel,
          sizes: copperSizes,
        })
      )
    );

    const aluminium = await tx.wireMaterial.create({
      data: {
        name: "Aluminium",
        slug: "aluminium",
        sortOrder: 2,
      },
    });

    // Aluminium: PVC flat cable, solid conductors
    await addCategory(
      aluminium.id,
      "PVC Aluminium Flat Cable Solid Conductors",
      "pvc-aluminium-flat-cable-solid-conductors",
      1,
      [
        {
          coreLabel: "2 core",
          sizes: [2.5, 4.0, 6.0, 8.0, 10.0],
        },
      ]
    );

    // Aluminium: PVC round cable, unarmoured, solid conductors
    const roundSizes = [
      2.5, 4.0, 6.0, 8.0, 10.0,
      12.0, 14.0, 16.0, 18.0, 20.0,
    ];

    await addCategory(
      aluminium.id,
      "PVC Aluminium Round Cable Unarmoured Solid Conductors",
      "pvc-aluminium-round-cable-unarmoured-solid-conductors",
      2,
      ["2 core", "3 core", "4 core"].map((coreLabel) => ({
        coreLabel,
        sizes: roundSizes,
      }))
    );

    // Aluminium: armoured GI strip cable, stranded conductors
    const giStripSizes = [16.0, 25.0, 35.0, 50.0, 70.0, 95.0];

    await addCategory(
      aluminium.id,
      "PVC Aluminium Armoured GI Strip Cable Stranded Conductors",
      "pvc-aluminium-armoured-gi-strip-cable-stranded-conductors",
      3,
      [
        { coreLabel: "2 core", sizes: giStripSizes },
        { coreLabel: "3 core", sizes: giStripSizes },
        {
          coreLabel: "3.5 core",
          sizes: [25.0, 35.0, 50.0, 70.0, 95.0],
        },
        { coreLabel: "4 core", sizes: giStripSizes },
      ]
    );

    // Aluminium: armoured GI wire cable, solid conductors
    const giWireSizes = [2.5, 4.0, 6.0, 10.0, 16.0];

    await addCategory(
      aluminium.id,
      "PVC Aluminium Armoured GI Wire Cable Solid Conductors",
      "pvc-aluminium-armoured-gi-wire-cable-solid-conductors",
      4,
      [
        { coreLabel: "2 core", sizes: giWireSizes },
        { coreLabel: "3 core", sizes: giWireSizes },
        { coreLabel: "3.5 core", sizes: [] },
        { coreLabel: "4 core", sizes: giWireSizes },
      ]
    );

    // Aluminium: armoured cable, solid conductors
    const armouredSizes = [
      2.5, 4.0, 6.0, 10.0, 16.0,
      25.0, 35.0, 50.0, 70.0, 95.0,
    ];

    await addCategory(
      aluminium.id,
      "PVC Aluminium Armoured Cable Solid Conductors",
      "pvc-aluminium-armoured-cable-solid-conductors",
      5,
      [
        { coreLabel: "2 core", sizes: armouredSizes },
        { coreLabel: "3 core", sizes: armouredSizes },
        {
          coreLabel: "3.5 core",
          sizes: [25.0, 35.0, 50.0, 70.0, 95.0],
        },
        { coreLabel: "4 core", sizes: armouredSizes },
      ]
    );
  });

  console.log("Wire catalogue successfully imported.");

  const materials = await prisma.wireMaterial.findMany({
    include: {
      categories: {
        include: {
          configurations: {
            include: {
              sizes: true,
            },
          },
        },
      },
    },
  });

  console.log(
    `Imported ${materials.length} materials and ${
      materials.reduce((sum, material) => sum + material.categories.length, 0)
    } categories.`
  );
}

main()
  .catch((error) => {
    console.error("Wire catalogue import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
