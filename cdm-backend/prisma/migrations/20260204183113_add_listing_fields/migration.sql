-- AlterTable
ALTER TABLE "vehicles" ADD COLUMN     "address" TEXT,
ADD COLUMN     "exterior_color" TEXT,
ADD COLUMN     "fuel_type" TEXT,
ADD COLUMN     "interior_color" TEXT,
ADD COLUMN     "odometer" INTEGER,
ADD COLUMN     "special_price" DOUBLE PRECISION,
ADD COLUMN     "transmission" TEXT,
ADD COLUMN     "zip" TEXT;
