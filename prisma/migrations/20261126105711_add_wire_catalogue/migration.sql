/*
  Warnings:

  - You are about to drop the `Category` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Inventory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Product` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductImage` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductSpecification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductUnit` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductVariant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `StockMovement` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Category" DROP CONSTRAINT "Category_parentId_fkey";

-- DropForeignKey
ALTER TABLE "Inventory" DROP CONSTRAINT "Inventory_variantId_fkey";

-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "ProductImage" DROP CONSTRAINT "ProductImage_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductSpecification" DROP CONSTRAINT "ProductSpecification_variantId_fkey";

-- DropForeignKey
ALTER TABLE "ProductUnit" DROP CONSTRAINT "ProductUnit_variantId_fkey";

-- DropForeignKey
ALTER TABLE "ProductVariant" DROP CONSTRAINT "ProductVariant_productId_fkey";

-- DropForeignKey
ALTER TABLE "StockMovement" DROP CONSTRAINT "StockMovement_createdById_fkey";

-- DropForeignKey
ALTER TABLE "StockMovement" DROP CONSTRAINT "StockMovement_variantId_fkey";

-- DropTable
DROP TABLE "Category";

-- DropTable
DROP TABLE "Inventory";

-- DropTable
DROP TABLE "Product";

-- DropTable
DROP TABLE "ProductImage";

-- DropTable
DROP TABLE "ProductSpecification";

-- DropTable
DROP TABLE "ProductUnit";

-- DropTable
DROP TABLE "ProductVariant";

-- DropTable
DROP TABLE "StockMovement";

-- DropEnum
DROP TYPE "ProductStatus";

-- DropEnum
DROP TYPE "StockMovementType";

-- CreateTable
CREATE TABLE "WireMaterial" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WireMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WireCategory" (
    "id" TEXT NOT NULL,
    "materialId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WireCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WireConfiguration" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "coreLabel" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WireConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WireSize" (
    "id" TEXT NOT NULL,
    "configurationId" TEXT NOT NULL,
    "sizeMm2" DECIMAL(7,2) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WireSize_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WireMaterial_name_key" ON "WireMaterial"("name");

-- CreateIndex
CREATE UNIQUE INDEX "WireMaterial_slug_key" ON "WireMaterial"("slug");

-- CreateIndex
CREATE INDEX "WireCategory_materialId_idx" ON "WireCategory"("materialId");

-- CreateIndex
CREATE UNIQUE INDEX "WireCategory_materialId_slug_key" ON "WireCategory"("materialId", "slug");

-- CreateIndex
CREATE INDEX "WireConfiguration_categoryId_idx" ON "WireConfiguration"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "WireConfiguration_categoryId_coreLabel_key" ON "WireConfiguration"("categoryId", "coreLabel");

-- CreateIndex
CREATE INDEX "WireSize_configurationId_idx" ON "WireSize"("configurationId");

-- CreateIndex
CREATE UNIQUE INDEX "WireSize_configurationId_sizeMm2_key" ON "WireSize"("configurationId", "sizeMm2");

-- AddForeignKey
ALTER TABLE "WireCategory" ADD CONSTRAINT "WireCategory_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "WireMaterial"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WireConfiguration" ADD CONSTRAINT "WireConfiguration_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "WireCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WireSize" ADD CONSTRAINT "WireSize_configurationId_fkey" FOREIGN KEY ("configurationId") REFERENCES "WireConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE;
