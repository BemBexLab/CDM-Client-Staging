-- CreateTable
CREATE TABLE "global_lease_config" (
    "id" TEXT NOT NULL,
    "contact_number" TEXT NOT NULL DEFAULT '',
    "reserve_price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" TEXT,

    CONSTRAINT "global_lease_config_pkey" PRIMARY KEY ("id")
);

