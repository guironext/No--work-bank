-- AlterTable
ALTER TABLE "workbank"."members" ADD COLUMN "cv_generated_at" TIMESTAMPTZ(6);

-- Les CV déjà validés ont forcément été générés avant leur validation.
UPDATE "workbank"."members" SET "cv_generated_at" = "cv_validated_at" WHERE "cv_validated_at" IS NOT NULL;
