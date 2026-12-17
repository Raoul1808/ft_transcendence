-- Add up migration script here

ALTER TABLE players ADD COLUMN use_gravatar BOOLEAN NOT NULL DEFAULT false;
