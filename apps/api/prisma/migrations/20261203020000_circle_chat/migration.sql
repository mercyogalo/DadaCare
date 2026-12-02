ALTER TYPE "CircleCategory" ADD VALUE IF NOT EXISTS 'siku_ngumu';

CREATE TYPE "MessageKind" AS ENUM ('text', 'file');

CREATE TYPE "NotificationKind" AS ENUM ('message', 'reaction', 'companion');

ALTER TABLE "shared_reports" ADD COLUMN "include_sections" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE TABLE "circle_groups" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "topic" TEXT,
    "category" "CircleCategory" NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "circle_groups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_members" (
    "id" UUID NOT NULL,
    "group_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "last_read_at" TIMESTAMPTZ(3),
    "joined_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "circle_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_messages" (
    "id" UUID NOT NULL,
    "group_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "kind" "MessageKind" NOT NULL DEFAULT 'text',
    "file_url" TEXT,
    "file_name" TEXT,
    "file_mime" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "circle_messages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_reactions" (
    "id" UUID NOT NULL,
    "message_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "emoji" TEXT NOT NULL DEFAULT 'heart',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "circle_reactions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "kind" "NotificationKind" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "group_id" UUID,
    "message_id" UUID,
    "read_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "circle_groups_category_idx" ON "circle_groups"("category");
CREATE INDEX "circle_groups_created_at_idx" ON "circle_groups"("created_at");
CREATE UNIQUE INDEX "circle_members_group_id_user_id_key" ON "circle_members"("group_id", "user_id");
CREATE INDEX "circle_members_user_id_idx" ON "circle_members"("user_id");
CREATE INDEX "circle_messages_group_id_created_at_idx" ON "circle_messages"("group_id", "created_at");
CREATE INDEX "circle_messages_user_id_idx" ON "circle_messages"("user_id");
CREATE UNIQUE INDEX "circle_reactions_message_id_user_id_emoji_key" ON "circle_reactions"("message_id", "user_id", "emoji");
CREATE INDEX "circle_reactions_user_id_idx" ON "circle_reactions"("user_id");
CREATE INDEX "notifications_user_id_created_at_idx" ON "notifications"("user_id", "created_at");
CREATE INDEX "notifications_user_id_read_at_idx" ON "notifications"("user_id", "read_at");

ALTER TABLE "circle_groups" ADD CONSTRAINT "circle_groups_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "circle_members" ADD CONSTRAINT "circle_members_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "circle_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_members" ADD CONSTRAINT "circle_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_messages" ADD CONSTRAINT "circle_messages_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "circle_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_messages" ADD CONSTRAINT "circle_messages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_reactions" ADD CONSTRAINT "circle_reactions_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "circle_messages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "circle_reactions" ADD CONSTRAINT "circle_reactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
