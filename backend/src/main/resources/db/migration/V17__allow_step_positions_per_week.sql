-- Allow roadmap step positions to restart within each week.

ALTER TABLE roadmap_steps
    DROP CONSTRAINT uq_roadmap_steps_position;

ALTER TABLE roadmap_steps
    ADD CONSTRAINT uq_roadmap_steps_week_position
    UNIQUE (roadmap_id, week_number, position)
    DEFERRABLE INITIALLY DEFERRED;