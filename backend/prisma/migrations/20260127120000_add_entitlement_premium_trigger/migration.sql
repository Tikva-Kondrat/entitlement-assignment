-- Function to recompute "hasPremiumFeatures" for a given entitlement
CREATE OR REPLACE FUNCTION "refresh_entitlement_has_premium"("entitlement_id" TEXT)
RETURNS void AS $$
DECLARE
    has_premium BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM "entitlement_features" ef
        JOIN "features" f ON f."id" = ef."featureId"
        WHERE ef."entitlementId" = entitlement_id
          AND f."isPremium" = TRUE
    )
    INTO has_premium;

    UPDATE "entitlements"
    SET "hasPremiumFeatures" = has_premium
    WHERE "id" = entitlement_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger function to call recompute after changes in entitlement_features
CREATE OR REPLACE FUNCTION "entitlement_features_after_change"()
RETURNS trigger AS $$
DECLARE
    target_entitlement_id TEXT;
BEGIN
    target_entitlement_id := COALESCE(NEW."entitlementId", OLD."entitlementId");

    PERFORM "refresh_entitlement_has_premium"(target_entitlement_id);

    -- AFTER trigger, returned row is ignored; we return NULL
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Single trigger handling INSERT, UPDATE and DELETE on entitlement_features
CREATE TRIGGER "trg_entitlement_features_after_change"
AFTER INSERT OR UPDATE OR DELETE ON "entitlement_features"
FOR EACH ROW
EXECUTE FUNCTION "entitlement_features_after_change"();

-- One-time backfill of hasPremiumFeatures based on existing data
UPDATE "entitlements" e
SET "hasPremiumFeatures" = EXISTS (
    SELECT 1
    FROM "entitlement_features" ef
    JOIN "features" f ON f."id" = ef."featureId"
    WHERE ef."entitlementId" = e."id"
      AND f."isPremium" = TRUE
);

