-- How soon the enquirer wants to start (e.g. "ASAP", "Just exploring").
-- Optional, like budget; allowed values are validated by the contact form schema.

ALTER TABLE enquiries ADD COLUMN timeline text CHECK (timeline IS NULL OR char_length(timeline) <= 50);
