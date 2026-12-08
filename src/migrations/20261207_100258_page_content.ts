import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "page_content_about_expertise" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "page_content_services_why_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "page_content_services_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "page_content" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"about_hero_headline" varchar NOT NULL,
  	"about_hero_intro" varchar,
  	"about_who_heading" varchar,
  	"about_who_text" varchar,
  	"about_mission_heading" varchar DEFAULT 'Our Mission',
  	"about_mission_text" varchar,
  	"about_vision_heading" varchar DEFAULT 'Our Vision',
  	"about_vision_text" varchar,
  	"about_expertise_heading" varchar DEFAULT 'Our Expertise',
  	"about_team_heading" varchar DEFAULT 'The People',
  	"about_approach_heading" varchar DEFAULT 'How We Work With Clients',
  	"about_approach_intro" varchar,
  	"about_cta_headline" varchar DEFAULT 'Let''s Start a Project.',
  	"services_hero_headline" varchar DEFAULT 'Services built around how your business grows.',
  	"services_hero_intro" varchar,
  	"services_overview_heading" varchar DEFAULT 'Six disciplines, one connected team',
  	"services_capabilities_heading" varchar DEFAULT 'Our capabilities',
  	"services_why_heading" varchar DEFAULT 'Why choose Graphix_',
  	"services_process_heading" varchar DEFAULT 'Our working process',
  	"services_cta_headline" varchar DEFAULT 'Let''s Create Something That Moves Your Business Forward.',
  	"work_insights_portfolio_headline" varchar DEFAULT 'Work that connects ideas with results.',
  	"work_insights_portfolio_intro" varchar,
  	"work_insights_insights_headline" varchar DEFAULT 'Insights, Ideas & Creative Thinking',
  	"work_insights_insights_intro" varchar,
  	"contact_contact_headline" varchar DEFAULT 'Let''s Connect.',
  	"contact_contact_intro" varchar,
  	"contact_form_heading" varchar DEFAULT 'Tell us about your project',
  	"contact_form_note" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "page_content_about_expertise" ADD CONSTRAINT "page_content_about_expertise_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_content_services_why_points" ADD CONSTRAINT "page_content_services_why_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_content_services_steps" ADD CONSTRAINT "page_content_services_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_content"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "page_content_about_expertise_order_idx" ON "page_content_about_expertise" USING btree ("_order");
  CREATE INDEX "page_content_about_expertise_parent_id_idx" ON "page_content_about_expertise" USING btree ("_parent_id");
  CREATE INDEX "page_content_services_why_points_order_idx" ON "page_content_services_why_points" USING btree ("_order");
  CREATE INDEX "page_content_services_why_points_parent_id_idx" ON "page_content_services_why_points" USING btree ("_parent_id");
  CREATE INDEX "page_content_services_steps_order_idx" ON "page_content_services_steps" USING btree ("_order");
  CREATE INDEX "page_content_services_steps_parent_id_idx" ON "page_content_services_steps" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "page_content_about_expertise" CASCADE;
  DROP TABLE "page_content_services_why_points" CASCADE;
  DROP TABLE "page_content_services_steps" CASCADE;
  DROP TABLE "page_content" CASCADE;`)
}
