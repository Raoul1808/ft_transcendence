-- Add up migration script here

ALTER TABLE players ADD COLUMN email VARCHAR(254);
UPDATE players SET email = 'john.doe.'||players.id||'@example.com';
ALTER TABLE players ALTER COLUMN email SET NOT NULL;
ALTER TABLE players ADD CONSTRAINT players_email_key UNIQUE (email);
