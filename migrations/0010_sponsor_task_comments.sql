ALTER TABLE sponsor_tasks ADD COLUMN comment_required INTEGER NOT NULL DEFAULT 0 CHECK(comment_required IN (0,1));
ALTER TABLE sponsor_task_claims ADD COLUMN comment TEXT NOT NULL DEFAULT '';
