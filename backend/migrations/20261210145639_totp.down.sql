-- Add down migration script here

ALTER TABLE players DROP COLUMN totp_secret;
