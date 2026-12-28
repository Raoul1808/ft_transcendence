-- Add down migration script here

ALTER TABLE players DROP COLUMN banner;
ALTER TABLE players DROP COLUMN avatar;