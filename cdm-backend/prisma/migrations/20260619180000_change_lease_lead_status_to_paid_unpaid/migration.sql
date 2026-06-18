-- Rebuild the LeaseLeadStatus enum so the backend only accepts Paid/Unpaid.
-- Existing non-paid statuses are normalized to Unpaid during the cast.

ALTER TYPE "LeaseLeadStatus" RENAME TO "LeaseLeadStatus_old";

CREATE TYPE "LeaseLeadStatus" AS ENUM ('Paid', 'Unpaid');

ALTER TABLE "lease_leads"
  ALTER COLUMN "status" DROP DEFAULT;

ALTER TABLE "lease_leads"
  ALTER COLUMN "status" TYPE "LeaseLeadStatus"
  USING (
    CASE
      WHEN "status"::text = 'Paid' THEN 'Paid'
      ELSE 'Unpaid'
    END::"LeaseLeadStatus"
  );

ALTER TABLE "lease_leads"
  ALTER COLUMN "status" SET DEFAULT 'Unpaid';

DROP TYPE "LeaseLeadStatus_old";
