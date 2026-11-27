-- AlterTable
ALTER TABLE "Sale" ADD COLUMN     "buyerType" TEXT NOT NULL DEFAULT 'CUSTOMER',
ADD COLUMN     "supplierId" TEXT;

-- CreateIndex
CREATE INDEX "Sale_supplierId_idx" ON "Sale"("supplierId");

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE SET NULL ON UPDATE CASCADE;
