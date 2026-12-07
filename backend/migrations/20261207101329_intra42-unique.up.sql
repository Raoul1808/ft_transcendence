-- Add up migration script here
ALTER TABLE players ADD CONSTRAINT players_intra_42_id_key UNIQUE (intra_42_id);