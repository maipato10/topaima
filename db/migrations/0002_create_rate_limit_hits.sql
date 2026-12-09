-- Sliding-window rate limiting shared by every server instance.
-- `key` is a namespaced, hashed identifier such as "enquiry:<ip-hash>".

CREATE TABLE rate_limit_hits (
  id     bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  key    text        NOT NULL,
  hit_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX rate_limit_hits_key_hit_at_idx ON rate_limit_hits (key, hit_at DESC);
CREATE INDEX rate_limit_hits_hit_at_idx ON rate_limit_hits (hit_at);
