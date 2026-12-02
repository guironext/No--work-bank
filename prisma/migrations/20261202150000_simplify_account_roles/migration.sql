-- Réduit les rôles de compte à : candidat, entreprise, centre_formation,
-- directeur, formateur, admin, manager, comptable.
-- Rôles supprimés et rôle de reprise :
--   professionnel, ambassadeur -> candidat
--   entrepreneur, investisseur, recruteur -> entreprise
--   universite -> centre_formation

ALTER TYPE "workbank"."account_role" RENAME TO "account_role_old";

CREATE TYPE "workbank"."account_role" AS ENUM (
  'candidat',
  'entreprise',
  'centre_formation',
  'directeur',
  'formateur',
  'admin',
  'manager',
  'comptable'
);

ALTER TABLE "workbank"."members" ALTER COLUMN "role" DROP DEFAULT;

ALTER TABLE "workbank"."members"
  ALTER COLUMN "role" TYPE "workbank"."account_role"
  USING (
    CASE "role"::text
      WHEN 'professionnel' THEN 'candidat'
      WHEN 'ambassadeur' THEN 'candidat'
      WHEN 'entrepreneur' THEN 'entreprise'
      WHEN 'investisseur' THEN 'entreprise'
      WHEN 'recruteur' THEN 'entreprise'
      WHEN 'universite' THEN 'centre_formation'
      ELSE "role"::text
    END
  )::"workbank"."account_role";

ALTER TABLE "workbank"."members" ALTER COLUMN "role" SET DEFAULT 'candidat';

ALTER TABLE "workbank"."member_invitations"
  ALTER COLUMN "role" TYPE "workbank"."account_role"
  USING (
    CASE "role"::text
      WHEN 'professionnel' THEN 'candidat'
      WHEN 'ambassadeur' THEN 'candidat'
      WHEN 'entrepreneur' THEN 'entreprise'
      WHEN 'investisseur' THEN 'entreprise'
      WHEN 'recruteur' THEN 'entreprise'
      WHEN 'universite' THEN 'centre_formation'
      ELSE "role"::text
    END
  )::"workbank"."account_role";

DROP TYPE "workbank"."account_role_old";
