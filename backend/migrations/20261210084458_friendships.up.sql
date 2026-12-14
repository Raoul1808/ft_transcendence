-- Add up migration script here
Create TABLE friendships (
	requester_id	BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
	addressee_id	BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
	status			TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted')),
	created_at		TIMESTAMPTZ NOT NULL DEFAULT now(),
	PRIMARY KEY (requester_id, addressee_id),
	CHECK (requester_id <> addressee_id)
);

CREATE UNIQUE INDEX friendships_pair ON friendships
	(LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id));
CREATE INDEX friendships_addressee_idx ON friendships (addressee_id);