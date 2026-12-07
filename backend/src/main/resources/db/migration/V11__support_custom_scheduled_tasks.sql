-- Generated roadmap tasks still reference a Steppie step.
-- Custom scheduled tasks belong to a roadmap but have no generated step.
ALTER TABLE steppie_scheduled_tasks
    ALTER COLUMN step_id DROP NOT NULL;

-- Store custom task details directly on the scheduled task.
ALTER TABLE steppie_scheduled_tasks
    ADD COLUMN title VARCHAR(300),
    ADD COLUMN description VARCHAR(2000),
    ADD COLUMN estimated_minutes INTEGER;

ALTER TABLE steppie_scheduled_tasks
    ADD CONSTRAINT chk_steppie_scheduled_custom_task_details
    CHECK (
        step_id IS NOT NULL
        OR (
            title IS NOT NULL
            AND length(trim(title)) > 0
            AND description IS NOT NULL
            AND length(trim(description)) > 0
        )
    );

ALTER TABLE steppie_scheduled_tasks
    ADD CONSTRAINT chk_steppie_scheduled_custom_estimated_minutes
    CHECK (
        estimated_minutes IS NULL
        OR estimated_minutes > 0
    );