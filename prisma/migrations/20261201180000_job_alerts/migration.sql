-- CreateTable
CREATE TABLE "workbank"."job_alerts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "member_id" UUID NOT NULL,
    "keyword" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT '',
    "contract_type" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "job_alerts_member" ON "workbank"."job_alerts"("member_id");

-- AddForeignKey
ALTER TABLE "workbank"."job_alerts" ADD CONSTRAINT "job_alerts_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
