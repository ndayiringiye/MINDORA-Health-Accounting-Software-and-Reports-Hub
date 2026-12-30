CREATE TYPE "ContactType" AS ENUM ('corporate', 'university', 'school', 'ngo', 'hospital', 'government', 'supplier');
CREATE TYPE "OrganizationSize" AS ENUM ('small', 'large');
CREATE TYPE "ItemType" AS ENUM ('good', 'service', 'package');
CREATE TYPE "BillingUnit" AS ENUM ('unit', 'day', 'participant_day', 'participant_year', 'year');
CREATE TYPE "PackageComponentType" AS ENUM ('app', 'training', 'board');
CREATE TABLE "contacts" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "type" "ContactType" NOT NULL,
  "org_size" "OrganizationSize",
  "tin" TEXT,
  "email" TEXT,
  "phone" TEXT,
  "is_customer" BOOLEAN NOT NULL DEFAULT false,
  "is_supplier" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "created_by" UUID,
  CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "items" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "sku" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "type" "ItemType" NOT NULL,
  "segment_id" UUID,
  "income_account_id" TEXT,
  "expense_account_id" TEXT,
  "inventory_account_id" TEXT,
  "reorder_level" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "created_by" UUID,
  CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "price_rules" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "item_id" UUID NOT NULL,
  "org_size" "OrganizationSize" NOT NULL,
  "billing_unit" "BillingUnit" NOT NULL,
  "min_price" BIGINT NOT NULL,
  "max_price" BIGINT NOT NULL,
  "default_price" BIGINT NOT NULL,
  "valid_from" DATE NOT NULL,
  "valid_to" DATE,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "created_by" UUID,
  CONSTRAINT "price_rules_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "package_components" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "package_item_id" UUID NOT NULL,
  "component" "PackageComponentType" NOT NULL,
  "quantity" INTEGER NOT NULL,
  "revenue_share_percent" DECIMAL(5,2) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "created_by" UUID,
  CONSTRAINT "package_components_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "tax_rates" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "percent" DECIMAL(5,2) NOT NULL,
  "valid_from" DATE NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "created_by" UUID,
  CONSTRAINT "tax_rates_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "wht_types" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "percent" DECIMAL(5,2) NOT NULL,
  "applies_to" TEXT NOT NULL,
  "valid_from" DATE NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "created_by" UUID,
  CONSTRAINT "wht_types_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "items_sku_key" ON "items"("sku");
CREATE UNIQUE INDEX "price_rules_item_id_org_size_billing_unit_valid_from_key"
  ON "price_rules"("item_id", "org_size", "billing_unit", "valid_from");
CREATE UNIQUE INDEX "package_components_package_item_id_component_key"
  ON "package_components"("package_item_id", "component");
CREATE INDEX "contacts_type_idx" ON "contacts"("type");
CREATE INDEX "items_type_idx" ON "items"("type");
CREATE INDEX "price_rules_item_id_org_size_valid_from_idx"
  ON "price_rules"("item_id", "org_size", "valid_from");
ALTER TABLE "items"
  ADD CONSTRAINT "items_income_account_id_fkey"
  FOREIGN KEY ("income_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "items"
  ADD CONSTRAINT "items_expense_account_id_fkey"
  FOREIGN KEY ("expense_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "items"
  ADD CONSTRAINT "items_inventory_account_id_fkey"
  FOREIGN KEY ("inventory_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "price_rules"
  ADD CONSTRAINT "price_rules_item_id_fkey"
  FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "package_components"
  ADD CONSTRAINT "package_components_package_item_id_fkey"
  FOREIGN KEY ("package_item_id") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
