-- Existing queued notifications keep NULL locale and use the player's saved language.
ALTER TABLE bot_notification_outbox ADD COLUMN locale TEXT;
CREATE INDEX IF NOT EXISTS idx_bot_notification_outbox_locale_status ON bot_notification_outbox(locale,status,id);
