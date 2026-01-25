-- CreateTable
CREATE TABLE "features" (
    "id" TEXT NOT NULL,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entitlement_features" (
    "entitlementId" TEXT NOT NULL,
    "featureId" TEXT NOT NULL,

    CONSTRAINT "entitlement_features_pkey" PRIMARY KEY ("entitlementId", "featureId")
);

-- CreateIndex
CREATE INDEX "entitlement_features_entitlementId_idx" ON "entitlement_features"("entitlementId");

-- CreateIndex
CREATE INDEX "entitlement_features_featureId_idx" ON "entitlement_features"("featureId");

-- AlterTable
ALTER TABLE "entitlements" ADD COLUMN "hasPremiumFeatures" BOOLEAN NOT NULL DEFAULT false;

-- Drop the old features array column
ALTER TABLE "entitlements" DROP COLUMN "features";

-- AddForeignKey
ALTER TABLE "entitlement_features" ADD CONSTRAINT "entitlement_features_entitlementId_fkey" FOREIGN KEY ("entitlementId") REFERENCES "entitlements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entitlement_features" ADD CONSTRAINT "entitlement_features_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "features"("id") ON DELETE CASCADE ON UPDATE CASCADE;
