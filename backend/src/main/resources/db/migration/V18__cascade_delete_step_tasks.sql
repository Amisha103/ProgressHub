ALTER TABLE scheduled_tasks
    DROP CONSTRAINT fk_tasks_step;

ALTER TABLE scheduled_tasks
    ADD CONSTRAINT fk_tasks_step
    FOREIGN KEY (roadmap_step_id, roadmap_id)
    REFERENCES roadmap_steps (id, roadmap_id)
    ON DELETE CASCADE;