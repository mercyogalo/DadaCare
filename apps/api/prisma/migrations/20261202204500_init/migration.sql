CREATE TYPE "CircleCategory" AS ENUM ('endometriosis', 'pcos', 'fibroids', 'adenomyosis', 'general');

CREATE TYPE "PostStatus" AS ENUM ('pending', 'published', 'held');

CREATE TYPE "CompanionStatus" AS ENUM ('open', 'matched', 'completed', 'cancelled');

CREATE TYPE "SupportType" AS ENUM ('waiting_room', 'translation', 'emotional', 'navigation');

CREATE TYPE "CareCategory" AS ENUM ('clinic', 'specialist', 'advocacy', 'counselling', 'pharmacy');

CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "clerk_id" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT '',
    "condition_tags" TEXT[],
    "trusted_contact_phone" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "onboarded_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "body_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "transcript" TEXT NOT NULL,
    "pain_score" INTEGER NOT NULL,
    "pain_locations" TEXT[],
    "physical_symptoms" TEXT[],
    "emotional_state" TEXT NOT NULL,
    "medications_and_relief" TEXT,
    "clinic_visit_log" JSONB,
    "gentle_body_insight" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "body_logs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "body_logs_pain_score_range" CHECK ("pain_score" >= 0 AND "pain_score" <= 10)
);

CREATE TABLE "shared_reports" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "share_token" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "include_identity" BOOLEAN NOT NULL DEFAULT false,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shared_reports_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_posts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "category" "CircleCategory" NOT NULL,
    "body" TEXT NOT NULL,
    "is_flare_sos" BOOLEAN NOT NULL DEFAULT false,
    "status" "PostStatus" NOT NULL DEFAULT 'pending',
    "moderation_reason" TEXT,
    "ai_moderation_passed" BOOLEAN NOT NULL DEFAULT false,
    "report_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "circle_posts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_replies" (
    "id" UUID NOT NULL,
    "post_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "status" "PostStatus" NOT NULL DEFAULT 'pending',
    "moderation_reason" TEXT,
    "ai_moderation_passed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "circle_replies_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "companion_requests" (
    "id" UUID NOT NULL,
    "requester_id" UUID NOT NULL,
    "companion_id" UUID,
    "hospital" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "meet_location" TEXT NOT NULL,
    "window_start" TIMESTAMPTZ(3) NOT NULL,
    "window_end" TIMESTAMPTZ(3) NOT NULL,
    "support_type" "SupportType" NOT NULL,
    "note" TEXT,
    "status" "CompanionStatus" NOT NULL DEFAULT 'open',
    "guidelines_ack_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "companion_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "care_resources" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "category" "CareCategory" NOT NULL,
    "city" TEXT NOT NULL,
    "accepts_sha" BOOLEAN NOT NULL,
    "accepts_private" BOOLEAN NOT NULL DEFAULT false,
    "phone" TEXT,
    "website" TEXT,
    "notes" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "care_resources_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_clerk_id_key" ON "users"("clerk_id");
CREATE UNIQUE INDEX "users_handle_key" ON "users"("handle");
CREATE INDEX "users_city_idx" ON "users"("city");
CREATE INDEX "users_created_at_idx" ON "users"("created_at");

CREATE INDEX "body_logs_user_id_idx" ON "body_logs"("user_id");
CREATE INDEX "body_logs_created_at_idx" ON "body_logs"("created_at");
CREATE INDEX "body_logs_user_id_created_at_idx" ON "body_logs"("user_id", "created_at");

CREATE UNIQUE INDEX "shared_reports_share_token_key" ON "shared_reports"("share_token");
CREATE INDEX "shared_reports_user_id_idx" ON "shared_reports"("user_id");
CREATE INDEX "shared_reports_share_token_idx" ON "shared_reports"("share_token");
CREATE INDEX "shared_reports_created_at_idx" ON "shared_reports"("created_at");

CREATE INDEX "circle_posts_user_id_idx" ON "circle_posts"("user_id");
CREATE INDEX "circle_posts_category_idx" ON "circle_posts"("category");
CREATE INDEX "circle_posts_created_at_idx" ON "circle_posts"("created_at");
CREATE INDEX "circle_posts_status_created_at_idx" ON "circle_posts"("status", "created_at");

CREATE INDEX "circle_replies_post_id_idx" ON "circle_replies"("post_id");
CREATE INDEX "circle_replies_user_id_idx" ON "circle_replies"("user_id");
CREATE INDEX "circle_replies_created_at_idx" ON "circle_replies"("created_at");

CREATE INDEX "companion_requests_requester_id_idx" ON "companion_requests"("requester_id");
CREATE INDEX "companion_requests_companion_id_idx" ON "companion_requests"("companion_id");
CREATE INDEX "companion_requests_city_idx" ON "companion_requests"("city");
CREATE INDEX "companion_requests_created_at_idx" ON "companion_requests"("created_at");
CREATE INDEX "companion_requests_status_city_idx" ON "companion_requests"("status", "city");

CREATE INDEX "care_resources_city_idx" ON "care_resources"("city");
CREATE INDEX "care_resources_category_idx" ON "care_resources"("category");
CREATE INDEX "care_resources_category_city_idx" ON "care_resources"("category", "city");

ALTER TABLE "body_logs" ADD CONSTRAINT "body_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "shared_reports" ADD CONSTRAINT "shared_reports_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_posts" ADD CONSTRAINT "circle_posts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_replies" ADD CONSTRAINT "circle_replies_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "circle_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_replies" ADD CONSTRAINT "circle_replies_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "companion_requests" ADD CONSTRAINT "companion_requests_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "companion_requests" ADD CONSTRAINT "companion_requests_companion_id_fkey" FOREIGN KEY ("companion_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
