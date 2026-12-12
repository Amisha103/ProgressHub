
-- Add persistent ordering for scheduled tasks.

ALTER TABLE scheduled_tasks
ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;

-- Assign existing tasks an initial position per user and date.
WITH ordered_tasks AS (
    SELECT
        id,
        ROW_NUMBER() OVER (
            PARTITION BY user_id, scheduled_date
            ORDER BY created_at ASC, id ASC
        ) - 1 AS new_order
    FROM scheduled_tasks
)
UPDATE scheduled_tasks st
SET sort_order = ordered_tasks.new_order
FROM ordered_tasks
WHERE st.id = ordered_tasks.id;

-- Support efficient date-based ordered task retrieval.
CREATE INDEX ix_tasks_user_date_sort
ON scheduled_tasks (user_id, scheduled_date, sort_order);
