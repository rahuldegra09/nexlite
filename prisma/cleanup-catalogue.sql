
BEGIN;

-- Remove stock transaction history first
DELETE FROM "StockMovement";

-- Remove inventory records
DELETE FROM "Inventory";

-- Remove product units and specifications
DELETE FROM "ProductUnit";
DELETE FROM "ProductSpecification";

-- Remove product images
DELETE FROM "ProductImage";

-- Remove product variants
DELETE FROM "ProductVariant";

-- Remove products and categories
DELETE FROM "Product";
DELETE FROM "Category";

-- Clear login sessions and verification records
-- Preserve User and Account tables
DELETE FROM "Session";
DELETE FROM "Verification";

COMMIT;
