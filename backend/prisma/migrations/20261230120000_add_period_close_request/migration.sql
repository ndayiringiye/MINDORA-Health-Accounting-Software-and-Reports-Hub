ALTER TABLE "accounting_periods" ADD COLUMN "close_requested_at" TIMESTAMPTZ(6), ADD COLUMN "close_requested_by" UUID;
