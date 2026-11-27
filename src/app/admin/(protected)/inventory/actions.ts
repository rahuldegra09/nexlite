 "use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const METRES_PER_BOX = 90;

async function requireSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized. Please log in.");
}

function readQuantity(formData: FormData) {
  const quantityMode = String(formData.get("quantityMode") || "loose");
  if (quantityMode === "boxes") {
    const raw = String(formData.get("boxCount") || "").trim();
    if (!/^[1-9]\d*$/.test(raw)) {
      throw new Error("Enter a valid number of boxes.");
    }
    const boxes = Number(raw);
    if (!Number.isSafeInteger(boxes) || boxes > 500) {
      throw new Error("Box count must be between 1 and 500 per entry.");
    }
    return { quantityMode, boxes, totalMeters: boxes * METRES_PER_BOX };
  }

  if (quantityMode === "loose") {
    const raw = String(formData.get("looseMeters") || formData.get("lengthMeters") || "").trim();
    if (!/^\d+(\.\d{1,3})?$/.test(raw)) {
      throw new Error("Enter a valid metre quantity with up to 3 decimal places.");
    }
    const metres = Number(raw);
    if (!Number.isFinite(metres) || metres <= 0) {
      throw new Error("Metres must be greater than zero.");
    }
    return { quantityMode, boxes: 0, totalMeters: metres };
  }

  // Backward compatibility with the previous receive-stock form.
  const raw = String(formData.get("lengthMeters") || "").trim();
  if (!/^\d+(\.\d{1,3})?$/.test(raw)) {
    throw new Error("Cable length must be a valid number.");
  }
  const metres = Number(raw);
  if (!Number.isFinite(metres) || metres <= 0) {
    throw new Error("Cable length must be greater than zero.");
  }
  return { quantityMode: "legacy", boxes: 0, totalMeters: metres };
}

async function validateSelection(tx: any, wireSizeId: string, warehouseId: string) {
  if (!wireSizeId) throw new Error("Please complete the cable selection.");
  if (!warehouseId) throw new Error("Please select a warehouse.");

  const wireSize = await tx.wireSize.findUnique({
    where: { id: wireSizeId },
    include: {
      configuration: {
        include: { category: { include: { material: true } } },
      },
    },
  });
  if (!wireSize) throw new Error("Selected wire size was not found.");

  const warehouse = await tx.warehouse.findUnique({ where: { id: warehouseId } });
  if (!warehouse || warehouse.status !== "ACTIVE") {
    throw new Error("Selected warehouse is unavailable.");
  }

  return wireSize;
}

async function createStockUnits(args: {
  tx: any;
  wireSizeId: string;
  warehouseId: string;
  supplierId: string | null;
  boxes: number;
  totalMeters: number;
  unitType: string;
  movementType: "RECEIPT" | "MANUFACTURE";
  notes: string;
}) {
  const { tx, wireSizeId, warehouseId, supplierId, boxes, totalMeters, unitType, movementType, notes } = args;

  // Each full box is a separate physical unit so partial-box balances can
  // later be tracked independently. Loose stock is one separate unit.
  const lengths = boxes > 0
    ? Array.from({ length: boxes }, () => METRES_PER_BOX)
    : [totalMeters];

  for (const length of lengths) {
    const unitCode = `NEX-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const inventoryUnit = await tx.inventoryUnit.create({
      data: {
        unitCode,
        unitType,
        wireSizeId,
        warehouseId,
        supplierId,
        initialLengthMeters: length.toFixed(3),
        remainingLengthMeters: length.toFixed(3),
        status: "ACTIVE",
      },
    });

    await tx.stockMovement.create({
      data: {
        inventoryUnitId: inventoryUnit.id,
        movementType,
        quantityPieces: 1,
        quantityMeters: length.toFixed(3),
        toWarehouseId: warehouseId,
        supplierId,
        referenceNumber: unitCode,
        notes: notes || (movementType === "MANUFACTURE" ? "Newly manufactured stock" : "Initial stock receipt"),
      },
    });
  }
}

export async function manufactureStock(formData: FormData) {
  await requireSession();

  const wireSizeId = String(formData.get("wireSizeId") || "").trim();
  const warehouseId = String(formData.get("warehouseId") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  const quantity = readQuantity(formData);

  await prisma.$transaction(async (tx) => {
    await validateSelection(tx, wireSizeId, warehouseId);
    await createStockUnits({
      tx,
      wireSizeId,
      warehouseId,
      supplierId: null,
      boxes: quantity.boxes,
      totalMeters: quantity.totalMeters,
      unitType: quantity.boxes > 0 ? "BOX" : "LOOSE",
      movementType: "MANUFACTURE",
      notes,
    });
  });

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/inventory");
  redirect("/admin/inventory?success=manufactured");
}

export async function receiveStock(formData: FormData) {
  await requireSession();

  const wireSizeId = String(formData.get("wireSizeId") || "").trim();
  const warehouseId = String(formData.get("warehouseId") || "").trim();
  const supplierId = String(formData.get("supplierId") || "").trim() || null;
  const notes = String(formData.get("notes") || "").trim();
  const quantity = readQuantity(formData);
  const legacyUnitType = String(formData.get("unitType") || "ROLL").trim();

  if (quantity.quantityMode === "legacy" && !["ROLL", "COIL", "PIECE"].includes(legacyUnitType)) {
    throw new Error("Invalid inventory unit type.");
  }

  await prisma.$transaction(async (tx) => {
    const wireSize = await validateSelection(tx, wireSizeId, warehouseId);

    if (supplierId) {
      const supplier = await tx.supplier.findUnique({ where: { id: supplierId } });
      if (!supplier || supplier.status !== "ACTIVE") {
        throw new Error("Selected supplier is unavailable.");
      }

      const materialId = wireSize.configuration.category.materialId;
      const supplierMaterial = await tx.supplierMaterial.findUnique({
        where: { supplierId_materialId: { supplierId, materialId } },
      });
      if (!supplierMaterial) {
        throw new Error("This supplier is not registered for the selected wire material.");
      }
    }

    await createStockUnits({
      tx,
      wireSizeId,
      warehouseId,
      supplierId,
      boxes: quantity.boxes,
      totalMeters: quantity.totalMeters,
      unitType: quantity.boxes > 0 ? "BOX" : quantity.quantityMode === "loose" ? "LOOSE" : legacyUnitType,
      movementType: "RECEIPT",
      notes,
    });
  });

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/inventory");
  redirect("/admin/inventory?success=received");
}

