-- Rename the existing column without losing its 144 records.
ALTER TABLE "WireSize"
RENAME COLUMN "sizeMm2" TO "sizeMm";