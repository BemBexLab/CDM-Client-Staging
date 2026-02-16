-- CreateTable
CREATE TABLE "finance_estimates" (
    "id" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "dealerId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "postcode" TEXT,
    "message" TEXT,
    "carPrice" DOUBLE PRECISION NOT NULL,
    "downPaymentAmount" DOUBLE PRECISION NOT NULL,
    "downPaymentType" TEXT NOT NULL,
    "tradeInValue" DOUBLE PRECISION NOT NULL,
    "amountOwed" DOUBLE PRECISION NOT NULL,
    "loanTermMonths" INTEGER NOT NULL,
    "creditScoreLabel" TEXT NOT NULL,
    "estimatedApr" DOUBLE PRECISION NOT NULL,
    "monthlyPayment" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "finance_estimates_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "finance_estimates" ADD CONSTRAINT "finance_estimates_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "finance_estimates" ADD CONSTRAINT "finance_estimates_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
