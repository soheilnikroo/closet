ALTER TYPE "public"."clothing_slot" ADD VALUE 'one_piece';--> statement-breakpoint
ALTER TYPE "public"."clothing_slot" ADD VALUE 'essentials';--> statement-breakpoint
ALTER TYPE "public"."outfit_item_role" ADD VALUE 'one_piece';--> statement-breakpoint
ALTER TYPE "public"."outfit_item_role" ADD VALUE 'essentials';--> statement-breakpoint
ALTER TABLE "user_style_profiles" ADD COLUMN "clothing_preference" varchar(16) DEFAULT 'all' NOT NULL;