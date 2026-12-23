-- Add up migration script here

ALTER TABLE players ADD COLUMN avatar INTEGER NOT NULL DEFAULT 1 CHECK (avatar >= 0);
ALTER TABLE players ADD COLUMN banner INTEGER NOT NULL DEFAULT 1 CHECK (banner >= 0);

UPDATE players SET avatar = 0 WHERE use_gravatar;