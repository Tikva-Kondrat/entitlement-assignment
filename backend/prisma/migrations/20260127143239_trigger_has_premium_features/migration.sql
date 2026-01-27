/*
  Warnings:

  - The primary key for the `entitlement_features` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[entitlementId,featureId]` on the table `entitlement_features` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "entitlement_features" DROP CONSTRAINT "entitlement_features_pkey";

-- CreateIndex
CREATE UNIQUE INDEX "entitlement_features_entitlementId_featureId_key" ON "entitlement_features"("entitlementId", "featureId");
