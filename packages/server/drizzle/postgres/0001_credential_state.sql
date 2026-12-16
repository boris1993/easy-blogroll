CREATE TABLE "admin_credential_state" (
	"admin_id" smallint PRIMARY KEY NOT NULL,
	"marker" "bytea" NOT NULL,
	CONSTRAINT "admin_credential_marker_check" CHECK (octet_length("marker") = 32)
);
--> statement-breakpoint
ALTER TABLE "admin_credential_state" ADD CONSTRAINT "admin_credential_state_admin_id_admins_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;