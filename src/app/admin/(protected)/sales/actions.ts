"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

type SubmittedItem = {
  wireSizeId: string;
  quantityMeters: number;
  unitPrice: number;
};

const money = (value: number) => value.toFixed(2);
const metres = (value: number) => value.toFixed(3);

export async function createSale(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const buyerType = String(
    formData.get("buyerType") ?? "WALK_IN"
  ).trim();

  const warehouseId = String(
    formData.get("warehouseId") ?? ""
  ).trim();

  const customerIdInput = String(
    formData.get("customerId") ?? ""
  ).trim();

  const supplierIdInput = String(
    formData.get("supplierId") ?? ""
  ).trim();

  const newCustomerName = String(
    formData.get("newCustomerName") ?? ""
  ).trim();

  const newCustomerPhone = String(
    formData.get("newCustomerPhone") ?? ""
  ).trim();

  const newCustomerEmail = String(
    formData.get("newCustomerEmail") ?? ""
  ).trim();

  const paymentMethod = String(
    formData.get("paymentMethod") ?? ""
  ).trim();

  const notes = String(
    formData.get("notes") ?? ""
  ).trim();

  const discount = Number(formData.get("discount") ?? 0);
  const amountPaid = Number(formData.get("amountPaid") ?? 0);

  const rawItems = String(formData.get("itemsJson") ?? "[]");

  if (!["CUSTOMER", "SUPPLIER", "WALK_IN"].includes(buyerType)) {
    throw new Error("Select a valid buyer type.");
  }

  if (!warehouseId) {
    throw new Error("Select a warehouse.");
  }

  if (
    !Number.isFinite(discount) ||
    discount < 0 ||
    !Number.isFinite(amountPaid) ||
    amountPaid < 0
  ) {
    throw new Error("Enter valid discount and payment amounts.");
  }

  let submitted: SubmittedItem[];

  try {
    submitted = JSON.parse(rawItems);
  } catch {
    throw new Error("The sale items could not be read.");
  }

  if (!Array.isArray(submitted) || submitted.length === 0) {
    throw new Error("Add at least one wire item.");
  }

  const items = submitted.map((item) => ({
    wireSizeId: String(item.wireSizeId ?? "").trim(),
    quantityMeters: Number(item.quantityMeters),
    unitPrice: Number(item.unitPrice),
  }));

  for (const item of items) {
    if (
      !item.wireSizeId ||
      !Number.isFinite(item.quantityMeters) ||
      item.quantityMeters <= 0 ||
      !Number.isFinite(item.unitPrice) ||
      item.unitPrice < 0
    ) {
      throw new Error(
        "Each item needs a wire size, positive quantity and valid rate."
      );
    }

    if (
      Math.round(item.quantityMeters * 1000) !==
      item.quantityMeters * 1000
    ) {
      throw new Error(
        "Cable quantity supports up to 3 decimal places."
      );
    }
  }

  // Calculate each line after rounding it to the stored currency precision.
  const lineTotals = items.map((item) =>
    Number((item.quantityMeters * item.unitPrice).toFixed(2))
  );

  const subtotal = Number(
    lineTotals.reduce((sum, value) => sum + value, 0).toFixed(2)
  );

  if (discount > subtotal) {
    throw new Error("Discount cannot exceed the subtotal.");
  }

  const total = Number((subtotal - discount).toFixed(2));

  if (amountPaid > total) {
    throw new Error("Amount received cannot exceed the invoice total.");
  }

  const balance = Number((total - amountPaid).toFixed(2));

  const paymentStatus =
    balance <= 0
      ? "PAID"
      : amountPaid > 0
        ? "PARTIAL"
        : "UNPAID";

  const invoiceNumber = `NX-${new Date()
    .toISOString()
    .slice(0, 10)
    .replaceAll("-", "")}-${randomUUID()
    .slice(0, 6)
    .toUpperCase()}`;

  await prisma.$transaction(
    async (tx) => {
      const warehouse = await tx.warehouse.findUnique({
        where: { id: warehouseId },
      });

      if (!warehouse || warehouse.status !== "ACTIVE") {
        throw new Error("The selected warehouse is not active.");
      }

      let customerId: string | null = null;
      let supplierId: string | null = null;
      let customerName = "Walk-in Customer";
      let customerPhone: string | null = null;

      if (buyerType === "CUSTOMER") {
        if (customerIdInput) {
          const customer = await tx.customer.findUnique({
            where: { id: customerIdInput },
          });

          if (!customer) {
            throw new Error("The selected customer was not found.");
          }

          customerId = customer.id;
          customerName = customer.name;
          customerPhone = customer.phone;
        } else {
          if (!newCustomerName) {
            throw new Error("Enter a customer name or select a customer.");
          }

          const existingByPhone = newCustomerPhone
            ? await tx.customer.findUnique({
                where: { phone: newCustomerPhone },
              })
            : null;

          const existingByEmail =
            !existingByPhone && newCustomerEmail
              ? await tx.customer.findUnique({
                  where: { email: newCustomerEmail },
                })
              : null;

          const existing = existingByPhone ?? existingByEmail;

          const customer =
            existing ??
            (await tx.customer.create({
              data: {
                name: newCustomerName,
                phone: newCustomerPhone || null,
                email: newCustomerEmail || null,
              },
            }));

          customerId = customer.id;
          customerName = customer.name;
          customerPhone = customer.phone;
        }
      }

      if (buyerType === "SUPPLIER") {
        if (!supplierIdInput) {
          throw new Error("Select a supplier.");
        }

        const supplier = await tx.supplier.findUnique({
          where: { id: supplierIdInput },
        });

        if (!supplier || supplier.status !== "ACTIVE") {
          throw new Error("The selected supplier is not active.");
        }

        supplierId = supplier.id;
        customerName = supplier.name;
        customerPhone = supplier.phone;
      }

      const sale = await tx.sale.create({
        data: {
          invoiceNumber,
          buyerType,
          customerId,
          supplierId,
          customerName,
          customerPhone,
          subtotal: money(subtotal),
          discount: money(discount),
          totalAmount: money(total),
          amountPaid: money(amountPaid),
          balanceDue: money(balance),
          paymentStatus,
          paymentMethod: paymentMethod || null,
          notes: notes || null,
          createdById: session.user.id,
        },
      });

      for (let index = 0; index < items.length; index++) {
        const item = items[index];
        const lineTotal = lineTotals[index];

        const wireSize = await tx.wireSize.findUnique({
          where: { id: item.wireSizeId },
          include: {
            configuration: {
              include: {
                category: {
                  include: { material: true },
                },
              },
            },
          },
        });

        if (!wireSize) {
          throw new Error(
            "A selected wire size no longer exists in the catalogue."
          );
        }

        // Oldest received stock is consumed first.
        const units = await tx.inventoryUnit.findMany({
          where: {
            wireSizeId: item.wireSizeId,
            warehouseId,
            status: "ACTIVE",
            remainingLengthMeters: { gt: 0 },
          },
          orderBy: [
            { receivedAt: "asc" },
            { createdAt: "asc" },
          ],
        });

        const available = units.reduce(
          (sum, unit) =>
            sum + Number(unit.remainingLengthMeters),
          0
        );

        if (available + 0.000001 < item.quantityMeters) {
          const category = wireSize.configuration.category;

          throw new Error(
            `Insufficient stock for ${category.material.name} / ${category.name} / ${wireSize.sizeMm.toString()} mm. Available: ${available.toFixed(3)} m; requested: ${item.quantityMeters.toFixed(3)} m.`
          );
        }

        await tx.saleItem.create({
          data: {
            saleId: sale.id,
            wireSizeId: item.wireSizeId,
            quantityMeters: metres(item.quantityMeters),
            unitPrice: money(item.unitPrice),
            lineTotal: money(lineTotal),
          },
        });

        let remainingToDeduct = item.quantityMeters;

        for (const unit of units) {
          if (remainingToDeduct <= 0.000001) {
            break;
          }

          const current = Number(unit.remainingLengthMeters);
          const deducted = Math.min(current, remainingToDeduct);

          const nextRemaining = Math.max(
            0,
            Number((current - deducted).toFixed(3))
          );

          // Conditional update prevents a stale stock value being used.
          const updated = await tx.inventoryUnit.updateMany({
            where: {
              id: unit.id,
              status: "ACTIVE",
              remainingLengthMeters: unit.remainingLengthMeters,
            },
            data: {
              remainingLengthMeters: metres(nextRemaining),
              status:
                nextRemaining <= 0 ? "DEPLETED" : "ACTIVE",
            },
          });

          if (updated.count !== 1) {
            throw new Error(
              "Stock changed while this sale was being processed. Please try again."
            );
          }

          await tx.stockMovement.create({
            data: {
              inventoryUnitId: unit.id,
              movementType: "SALE",
              quantityPieces: 0,
              quantityMeters: metres(deducted),
              fromWarehouseId: warehouseId,
              referenceNumber: invoiceNumber,
              saleId: sale.id,
              performedById: session.user.id,
              notes: `Sale invoice ${invoiceNumber}`,
            },
          });

          remainingToDeduct = Number(
            (remainingToDeduct - deducted).toFixed(3)
          );
        }

        if (remainingToDeduct > 0.000001) {
          throw new Error(
            "Unable to deduct the full requested quantity. The transaction was cancelled."
          );
        }
      }
    },
    {
      isolationLevel: "Serializable",
    }
  );

  revalidatePath("/admin/sales");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/dashboard");

  redirect(
    `/admin/sales?success=${encodeURIComponent(invoiceNumber)}`
  );
}