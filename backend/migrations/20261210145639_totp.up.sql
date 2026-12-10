-- Add up migration script here

ALTER TABLE players ADD COLUMN totp_secret VARCHAR(20);
