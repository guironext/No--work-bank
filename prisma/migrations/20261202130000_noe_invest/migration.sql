-- CreateEnum
CREATE TYPE "workbank"."invest_stage" AS ENUM ('idee', 'prototype', 'demarrage', 'croissance');

-- CreateEnum
CREATE TYPE "workbank"."invest_need_type" AS ENUM ('fonds_propres', 'pret', 'subvention', 'partenariat', 'autre');

-- CreateEnum
CREATE TYPE "workbank"."invest_project_status" AS ENUM ('ouvert', 'partenariat', 'clos');

-- CreateEnum
CREATE TYPE "workbank"."investor_kind" AS ENUM ('business_angel', 'fonds', 'institution', 'entreprise', 'autre');

-- CreateEnum
CREATE TYPE "workbank"."intro_status" AS ENUM ('demandee', 'en_discussion', 'conclu', 'refusee', 'abandonne');

-- CreateEnum
CREATE TYPE "workbank"."meeting_mode" AS ENUM ('visio', 'presentiel', 'telephone');

-- CreateEnum
CREATE TYPE "workbank"."meeting_status" AS ENUM ('proposee', 'confirmee', 'annulee');

-- CreateTable
CREATE TABLE "workbank"."invest_projects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "owner_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "sector" TEXT,
    "city" TEXT,
    "country_code" TEXT NOT NULL DEFAULT 'CI',
    "stage" "workbank"."invest_stage" NOT NULL DEFAULT 'idee',
    "need_type" "workbank"."invest_need_type" NOT NULL DEFAULT 'partenariat',
    "need_amount" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'XOF',
    "dossier" TEXT,
    "dossier_url" TEXT,
    "status" "workbank"."invest_project_status" NOT NULL DEFAULT 'ouvert',
    "acknowledged_at" TIMESTAMPTZ(6) NOT NULL,
    "validated_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invest_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workbank"."investor_profiles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "member_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "workbank"."investor_kind" NOT NULL DEFAULT 'business_angel',
    "sectors" TEXT,
    "stages" TEXT,
    "ticket_min" INTEGER,
    "ticket_max" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'XOF',
    "city" TEXT,
    "country_code" TEXT NOT NULL DEFAULT 'CI',
    "description" TEXT NOT NULL,
    "contact" TEXT,
    "validated_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "investor_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workbank"."invest_intros" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "project_id" UUID NOT NULL,
    "investor_id" UUID NOT NULL,
    "initiator_id" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "status" "workbank"."intro_status" NOT NULL DEFAULT 'demandee',
    "outcome" TEXT,
    "concluded_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invest_intros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workbank"."invest_messages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "intro_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invest_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workbank"."invest_meetings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "intro_id" UUID NOT NULL,
    "proposed_by_id" UUID NOT NULL,
    "scheduled_at" TIMESTAMPTZ(6) NOT NULL,
    "mode" "workbank"."meeting_mode" NOT NULL DEFAULT 'visio',
    "location" TEXT,
    "note" TEXT,
    "status" "workbank"."meeting_status" NOT NULL DEFAULT 'proposee',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invest_meetings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "invest_projects_owner" ON "workbank"."invest_projects"("owner_id");

-- CreateIndex
CREATE INDEX "invest_projects_status_validated" ON "workbank"."invest_projects"("status", "validated_at");

-- CreateIndex
CREATE UNIQUE INDEX "investor_profiles_member_id_key" ON "workbank"."investor_profiles"("member_id");

-- CreateIndex
CREATE INDEX "invest_intros_investor" ON "workbank"."invest_intros"("investor_id");

-- CreateIndex
CREATE UNIQUE INDEX "invest_intros_project_investor" ON "workbank"."invest_intros"("project_id", "investor_id");

-- CreateIndex
CREATE INDEX "invest_messages_intro_created" ON "workbank"."invest_messages"("intro_id", "created_at");

-- CreateIndex
CREATE INDEX "invest_meetings_intro_scheduled" ON "workbank"."invest_meetings"("intro_id", "scheduled_at");

-- AddForeignKey
ALTER TABLE "workbank"."invest_projects" ADD CONSTRAINT "invest_projects_owner_id_members_id_fk" FOREIGN KEY ("owner_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."investor_profiles" ADD CONSTRAINT "investor_profiles_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."invest_intros" ADD CONSTRAINT "invest_intros_project_id_invest_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "workbank"."invest_projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."invest_intros" ADD CONSTRAINT "invest_intros_investor_id_members_id_fk" FOREIGN KEY ("investor_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."invest_intros" ADD CONSTRAINT "invest_intros_initiator_id_members_id_fk" FOREIGN KEY ("initiator_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."invest_messages" ADD CONSTRAINT "invest_messages_intro_id_invest_intros_id_fk" FOREIGN KEY ("intro_id") REFERENCES "workbank"."invest_intros"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."invest_messages" ADD CONSTRAINT "invest_messages_author_id_members_id_fk" FOREIGN KEY ("author_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."invest_meetings" ADD CONSTRAINT "invest_meetings_intro_id_invest_intros_id_fk" FOREIGN KEY ("intro_id") REFERENCES "workbank"."invest_intros"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."invest_meetings" ADD CONSTRAINT "invest_meetings_proposed_by_id_members_id_fk" FOREIGN KEY ("proposed_by_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
