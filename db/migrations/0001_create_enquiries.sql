-- Enquiries submitted through the website contact form or the public REST API.
-- Personal data (POPIA): keep only what is needed to respond; the client IP is
-- stored as a salted SHA-256 hash, never in plain text.

CREATE TABLE enquiries (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text        NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  company         text                 CHECK (company IS NULL OR char_length(company) <= 120),
  email           text        NOT NULL CHECK (char_length(email) <= 200 AND position('@' in email) > 1),
  phone           text                 CHECK (phone IS NULL OR char_length(phone) <= 30),
  service         text        NOT NULL,
  budget          text,
  message         text        NOT NULL CHECK (char_length(message) BETWEEN 20 AND 5000),
  status          text        NOT NULL DEFAULT 'new'
                              CHECK (status IN ('new', 'in_progress', 'closed')),
  source          text        NOT NULL DEFAULT 'website'
                              CHECK (source IN ('website', 'api')),
  email_delivered boolean     NOT NULL DEFAULT false,
  ip_hash         text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Newest-first listing, optionally filtered by status.
CREATE INDEX enquiries_created_at_idx ON enquiries (created_at DESC, id DESC);
CREATE INDEX enquiries_status_created_at_idx ON enquiries (status, created_at DESC, id DESC);
