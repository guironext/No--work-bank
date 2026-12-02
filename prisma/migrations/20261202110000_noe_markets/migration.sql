-- CreateEnum
CREATE TYPE "workbank"."market_kind" AS ENUM ('appel_offres', 'demande_cotation', 'commande');

-- CreateEnum
CREATE TYPE "workbank"."market_status" AS ENUM ('ouvert', 'attribue', 'clos');

-- CreateEnum
CREATE TYPE "workbank"."market_bid_status" AS ENUM ('soumise', 'en_etude', 'retenue', 'refusee', 'retiree');

-- CreateEnum
CREATE TYPE "workbank"."market_progress" AS ENUM ('en_cours', 'livre', 'termine');

-- CreateTable
CREATE TABLE "workbank"."markets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "owner_id" UUID NOT NULL,
    "kind" "workbank"."market_kind" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "specs" TEXT,
    "specs_url" TEXT,
    "sector" TEXT,
    "city" TEXT,
    "country_code" TEXT NOT NULL DEFAULT 'CI',
    "budget" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'XOF',
    "quantity" TEXT,
    "deadline" DATE,
    "status" "workbank"."market_status" NOT NULL DEFAULT 'ouvert',
    "hidden_at" TIMESTAMPTZ(6),
    "awarded_bid_id" UUID,
    "awarded_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "markets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workbank"."market_bids" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "market_id" UUID NOT NULL,
    "bidder_id" UUID NOT NULL,
    "amount" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'XOF',
    "delay" TEXT,
    "message" TEXT NOT NULL,
    "document_url" TEXT,
    "status" "workbank"."market_bid_status" NOT NULL DEFAULT 'soumise',
    "progress" "workbank"."market_progress" NOT NULL DEFAULT 'en_cours',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "market_bids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workbank"."market_reviews" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "bid_id" UUID NOT NULL,
    "reviewer_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "market_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workbank"."market_providers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "member_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "is_supplier" BOOLEAN NOT NULL DEFAULT false,
    "is_subcontractor" BOOLEAN NOT NULL DEFAULT false,
    "sector" TEXT,
    "city" TEXT,
    "country_code" TEXT NOT NULL DEFAULT 'CI',
    "description" TEXT NOT NULL,
    "contact" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "market_providers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "markets_awarded_bid_id_key" ON "workbank"."markets"("awarded_bid_id");

-- CreateIndex
CREATE INDEX "markets_status_created" ON "workbank"."markets"("status", "created_at");

-- CreateIndex
CREATE INDEX "markets_owner" ON "workbank"."markets"("owner_id");

-- CreateIndex
CREATE INDEX "markets_kind" ON "workbank"."markets"("kind");

-- CreateIndex
CREATE INDEX "market_bids_bidder" ON "workbank"."market_bids"("bidder_id");

-- CreateIndex
CREATE UNIQUE INDEX "market_bids_market_bidder" ON "workbank"."market_bids"("market_id", "bidder_id");

-- CreateIndex
CREATE UNIQUE INDEX "market_reviews_bid_id_key" ON "workbank"."market_reviews"("bid_id");

-- CreateIndex
CREATE INDEX "market_reviews_provider" ON "workbank"."market_reviews"("provider_id");

-- CreateIndex
CREATE UNIQUE INDEX "market_providers_member_id_key" ON "workbank"."market_providers"("member_id");

-- CreateIndex
CREATE INDEX "market_providers_sector" ON "workbank"."market_providers"("sector");

-- AddForeignKey
ALTER TABLE "workbank"."markets" ADD CONSTRAINT "markets_owner_id_members_id_fk" FOREIGN KEY ("owner_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."market_bids" ADD CONSTRAINT "market_bids_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "workbank"."markets"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."market_bids" ADD CONSTRAINT "market_bids_bidder_id_members_id_fk" FOREIGN KEY ("bidder_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."market_reviews" ADD CONSTRAINT "market_reviews_bid_id_market_bids_id_fk" FOREIGN KEY ("bid_id") REFERENCES "workbank"."market_bids"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."market_reviews" ADD CONSTRAINT "market_reviews_reviewer_id_members_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."market_reviews" ADD CONSTRAINT "market_reviews_provider_id_members_id_fk" FOREIGN KEY ("provider_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "workbank"."market_providers" ADD CONSTRAINT "market_providers_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "workbank"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
