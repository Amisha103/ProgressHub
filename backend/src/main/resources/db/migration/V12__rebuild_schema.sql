-- =====================================================================
-- V12__rebuild_schema.sql
-- ProgressHub core schema - PostgreSQL 15+
--
-- DESTRUCTIVE MIGRATION:
-- Drops the existing application tables and recreates the schema.
-- Does NOT drop Flyway's flyway_schema_history table.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Drop existing application tables
-- ---------------------------------------------------------------------

DROP TABLE IF EXISTS steppie_scheduled_tasks CASCADE;
DROP TABLE IF EXISTS steppie_steps CASCADE;
DROP TABLE IF EXISTS steppie_roadmaps CASCADE;

DROP TABLE IF EXISTS daily_tasks CASCADE;
DROP TABLE IF EXISTS habit_schedules CASCADE;
DROP TABLE IF EXISTS habit_days CASCADE;
DROP TABLE IF EXISTS habits CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

DROP TABLE IF EXISTS google_calendar_oauth_states CASCADE;
DROP TABLE IF EXISTS google_calendar_connections CASCADE;
DROP TABLE IF EXISTS refresh_sessions CASCADE;

DROP TABLE IF EXISTS scheduled_tasks CASCADE;
DROP TABLE IF EXISTS roadmap_steps CASCADE;
DROP TABLE IF EXISTS roadmaps CASCADE;
DROP TABLE IF EXISTS ai_generations CASCADE;
DROP TABLE IF EXISTS refresh_tokens CASCADE;
DROP TABLE IF EXISTS devices CASCADE;
DROP TABLE IF EXISTS auth_identities CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ---------------------------------------------------------------------
-- 2. updated_at trigger function
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
    NEW.updated_at = now();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------
-- 3. Users
-- ---------------------------------------------------------------------

CREATE TABLE users (
                       id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                       email             TEXT        NOT NULL,
                       email_verified_at TIMESTAMPTZ,
                       name              TEXT        NOT NULL,
                       avatar_url        TEXT,
                       timezone          TEXT        NOT NULL DEFAULT 'UTC',
                       locale            TEXT        NOT NULL DEFAULT 'en',
                       week_starts_on    SMALLINT    NOT NULL DEFAULT 1,
                       status            TEXT        NOT NULL DEFAULT 'ACTIVE',
                       created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
                       updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

                       CONSTRAINT uq_users_email
                           UNIQUE (email),

                       CONSTRAINT chk_users_email_lower
                           CHECK (email = lower(email)),

                       CONSTRAINT chk_users_week_start
                           CHECK (week_starts_on BETWEEN 1 AND 7),

                       CONSTRAINT chk_users_status
                           CHECK (status IN ('ACTIVE', 'DISABLED'))
);

-- ---------------------------------------------------------------------
-- 4. Authentication identities
-- ---------------------------------------------------------------------

CREATE TABLE auth_identities (
                                 id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                 user_id          UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                                 provider         TEXT        NOT NULL,
                                 provider_subject TEXT,
                                 password_hash    TEXT,
                                 created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
                                 updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

                                 CONSTRAINT uq_auth_identity_provider_subject
                                     UNIQUE (provider, provider_subject),

                                 CONSTRAINT uq_auth_identity_user_provider
                                     UNIQUE (user_id, provider),

                                 CONSTRAINT chk_auth_provider
                                     CHECK (provider IN ('PASSWORD', 'GOOGLE')),

                                 CONSTRAINT chk_auth_credentials
                                     CHECK (
                                         (provider = 'PASSWORD' AND password_hash IS NOT NULL)
                                             OR
                                         (provider = 'GOOGLE' AND provider_subject IS NOT NULL)
                                         )
);

-- ---------------------------------------------------------------------
-- 5. Devices
-- ---------------------------------------------------------------------

CREATE TABLE devices (
                         id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                         user_id      UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                         platform     TEXT        NOT NULL,
                         push_token   TEXT,
                         app_version  TEXT,
                         last_seen_at TIMESTAMPTZ,
                         created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
                         updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

                         CONSTRAINT uq_devices_push_token
                             UNIQUE (push_token),

                         CONSTRAINT uq_devices_id_user
                             UNIQUE (id, user_id),

                         CONSTRAINT chk_devices_platform
                             CHECK (platform IN ('ANDROID', 'IOS', 'WEB'))
);

CREATE INDEX ix_devices_user
    ON devices (user_id);

-- ---------------------------------------------------------------------
-- 6. Refresh tokens
-- ---------------------------------------------------------------------

CREATE TABLE refresh_tokens (
                                id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                                device_id   UUID,
                                family_id   UUID        NOT NULL,
                                token_hash  TEXT        NOT NULL,
                                remember_me BOOLEAN     NOT NULL DEFAULT FALSE,
                                expires_at  TIMESTAMPTZ NOT NULL,
                                revoked_at  TIMESTAMPTZ,
                                user_agent  TEXT,
                                ip_address  INET,
                                created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

                                CONSTRAINT uq_refresh_tokens_hash
                                    UNIQUE (token_hash),

                                CONSTRAINT fk_refresh_tokens_device_user
                                    FOREIGN KEY (device_id, user_id)
                                        REFERENCES devices (id, user_id)
                                        ON DELETE CASCADE
);

CREATE INDEX ix_refresh_tokens_user
    ON refresh_tokens (user_id);

CREATE INDEX ix_refresh_tokens_family
    ON refresh_tokens (family_id);

CREATE INDEX ix_refresh_tokens_expires
    ON refresh_tokens (expires_at);

-- ---------------------------------------------------------------------
-- 7. Categories
-- ---------------------------------------------------------------------

CREATE TABLE categories (
                            id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                            user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                            name        TEXT        NOT NULL,
                            color       TEXT,
                            icon        TEXT,
                            sort_order  INTEGER     NOT NULL DEFAULT 0,
                            archived_at TIMESTAMPTZ,
                            created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
                            updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

                            CONSTRAINT uq_categories_id_user
                                UNIQUE (id, user_id),

                            CONSTRAINT chk_categories_name
                                CHECK (length(btrim(name)) BETWEEN 1 AND 100)
);

CREATE UNIQUE INDEX ux_categories_user_name
    ON categories (user_id, lower(name))
    WHERE archived_at IS NULL;

-- ---------------------------------------------------------------------
-- 8. Habits
-- ---------------------------------------------------------------------

CREATE TABLE habits (
                        id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                        user_id                 UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                        category_id             UUID,
                        title                   TEXT        NOT NULL,
                        description             TEXT,
                        icon                    TEXT,
                        color                   TEXT,

    -- ISO weekdays: 1 = Monday ... 7 = Sunday
                        recurrence_days         SMALLINT[]  NOT NULL,
                        start_date              DATE        NOT NULL,
                        end_date                DATE,

                        start_time              TIME,
                        duration_minutes        INTEGER,
                        reminder_minutes_before SMALLINT,

                        archived_at             TIMESTAMPTZ,
                        created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
                        updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
                        version                 BIGINT      NOT NULL DEFAULT 0,

                        CONSTRAINT uq_habits_id_user
                            UNIQUE (id, user_id),

                        CONSTRAINT fk_habits_category
                            FOREIGN KEY (category_id, user_id)
                                REFERENCES categories (id, user_id),

                        CONSTRAINT chk_habits_title
                            CHECK (length(btrim(title)) BETWEEN 1 AND 150),

                        CONSTRAINT chk_habits_days
                            CHECK (
                                cardinality(recurrence_days) BETWEEN 1 AND 7
                                    AND recurrence_days <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[]
),

    CONSTRAINT chk_habits_dates
        CHECK (end_date IS NULL OR end_date >= start_date),

    CONSTRAINT chk_habits_duration
        CHECK (duration_minutes IS NULL OR duration_minutes > 0),

    CONSTRAINT chk_habits_reminder
        CHECK (
            reminder_minutes_before IS NULL
            OR reminder_minutes_before >= 0
        )
);

CREATE INDEX ix_habits_user_active
    ON habits (user_id)
    WHERE archived_at IS NULL;

-- ---------------------------------------------------------------------
-- 9. Roadmaps
-- ---------------------------------------------------------------------

CREATE TABLE roadmaps (
                          id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                          user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                          title       TEXT        NOT NULL,
                          goal        TEXT        NOT NULL,
                          source      TEXT        NOT NULL DEFAULT 'AI',
                          status      TEXT        NOT NULL DEFAULT 'DRAFT',
                          start_date  DATE,
                          study_days  SMALLINT[],
                          created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
                          updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
                          version     BIGINT      NOT NULL DEFAULT 0,

                          CONSTRAINT uq_roadmaps_id_user
                              UNIQUE (id, user_id),

                          CONSTRAINT chk_roadmaps_source
                              CHECK (source IN ('AI', 'MANUAL')),

                          CONSTRAINT chk_roadmaps_status
                              CHECK (status IN ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED')),

                          CONSTRAINT chk_roadmaps_title
                              CHECK (length(btrim(title)) BETWEEN 1 AND 200),

                          CONSTRAINT chk_roadmaps_study_days
                              CHECK (
                                  study_days IS NULL
                                      OR (
                                          cardinality(study_days) BETWEEN 1 AND 7
                                              AND study_days <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[]
                                      )
                                  )
);

CREATE INDEX ix_roadmaps_user
    ON roadmaps (user_id, status);

-- ---------------------------------------------------------------------
-- 10. Roadmap steps
-- ---------------------------------------------------------------------

CREATE TABLE roadmap_steps (
                               id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                               roadmap_id        UUID        NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
                               week_number       SMALLINT    NOT NULL,
                               position          INTEGER     NOT NULL,
                               title             TEXT        NOT NULL,
                               description       TEXT,
                               estimated_minutes INTEGER,
                               created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
                               updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

                               CONSTRAINT uq_roadmap_steps_id_roadmap
                                   UNIQUE (id, roadmap_id),

                               CONSTRAINT uq_roadmap_steps_position
                                   UNIQUE (roadmap_id, position)
                                       DEFERRABLE INITIALLY DEFERRED,

                               CONSTRAINT chk_roadmap_steps_week
                                   CHECK (week_number > 0),

                               CONSTRAINT chk_roadmap_steps_position
                                   CHECK (position > 0),

                               CONSTRAINT chk_roadmap_steps_title
                                   CHECK (length(btrim(title)) BETWEEN 1 AND 300),

                               CONSTRAINT chk_roadmap_steps_minutes
                                   CHECK (estimated_minutes IS NULL OR estimated_minutes > 0)
);

-- ---------------------------------------------------------------------
-- 11. Scheduled tasks
--
-- HABIT        - one generated occurrence per original due date
-- ROADMAP_STEP - one-time task linked to a roadmap step
-- CUSTOM       - one-off task, optionally associated with a roadmap
--
-- original_date remains unchanged during rollover.
-- scheduled_date changes as the task is moved.
-- ---------------------------------------------------------------------

CREATE TABLE scheduled_tasks (
                                 id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                 user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,

                                 source_type     TEXT        NOT NULL,
                                 habit_id        UUID,
                                 roadmap_id      UUID,
                                 roadmap_step_id UUID,

                                 title           TEXT        NOT NULL,
                                 notes           TEXT,

                                 scheduled_date  DATE        NOT NULL,
                                 original_date   DATE        NOT NULL,
                                 start_time      TIME,
                                 duration_minutes INTEGER,
                                 actual_minutes   INTEGER,

                                 status          TEXT        NOT NULL DEFAULT 'PENDING',
                                 completed_at    TIMESTAMPTZ,
                                 cancelled_at    TIMESTAMPTZ,

                                 auto_rollover   BOOLEAN     NOT NULL DEFAULT FALSE,
                                 rollover_count  SMALLINT    NOT NULL DEFAULT 0,

                                 created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
                                 updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
                                 version         BIGINT      NOT NULL DEFAULT 0,

                                 CONSTRAINT uq_scheduled_tasks_id_user
                                     UNIQUE (id, user_id),

                                 CONSTRAINT fk_tasks_habit
                                     FOREIGN KEY (habit_id, user_id)
                                         REFERENCES habits (id, user_id)
                                         ON DELETE CASCADE,

                                 CONSTRAINT fk_tasks_roadmap
                                     FOREIGN KEY (roadmap_id, user_id)
                                         REFERENCES roadmaps (id, user_id)
                                         ON DELETE CASCADE,

                                 CONSTRAINT fk_tasks_step
                                     FOREIGN KEY (roadmap_step_id, roadmap_id)
                                         REFERENCES roadmap_steps (id, roadmap_id),

                                 CONSTRAINT chk_tasks_source
                                     CHECK (
                                         (
                                             source_type = 'HABIT'
                                                 AND habit_id IS NOT NULL
                                                 AND roadmap_id IS NULL
                                                 AND roadmap_step_id IS NULL
                                             )
                                             OR
                                         (
                                             source_type = 'ROADMAP_STEP'
                                                 AND habit_id IS NULL
                                                 AND roadmap_id IS NOT NULL
                                                 AND roadmap_step_id IS NOT NULL
                                             )
                                             OR
                                         (
                                             source_type = 'CUSTOM'
                                                 AND habit_id IS NULL
                                                 AND roadmap_step_id IS NULL
                                             )
                                         ),

                                 CONSTRAINT chk_tasks_status
                                     CHECK (status IN ('PENDING', 'COMPLETED', 'SKIPPED', 'MISSED', 'CANCELLED')),

                                 CONSTRAINT chk_tasks_completed_at
                                     CHECK ((status = 'COMPLETED') = (completed_at IS NOT NULL)),

                                 CONSTRAINT chk_tasks_cancelled_at
                                     CHECK ((status = 'CANCELLED') = (cancelled_at IS NOT NULL)),

                                 CONSTRAINT chk_tasks_title
                                     CHECK (length(btrim(title)) BETWEEN 1 AND 300),

                                 CONSTRAINT chk_tasks_duration
                                     CHECK (duration_minutes IS NULL OR duration_minutes > 0),

                                 CONSTRAINT chk_tasks_actual
                                     CHECK (actual_minutes IS NULL OR actual_minutes >= 0),

                                 CONSTRAINT chk_tasks_rollover
                                     CHECK (rollover_count >= 0)
);

-- A habit occurrence is identified by its original due date.
-- Do not use scheduled_date here: rollover may move it onto another
-- occurrence's scheduled date.
CREATE UNIQUE INDEX ux_tasks_habit_original_date
    ON scheduled_tasks (habit_id, original_date)
    WHERE habit_id IS NOT NULL;

-- A roadmap step may be scheduled only once.
CREATE UNIQUE INDEX ux_tasks_step
    ON scheduled_tasks (roadmap_step_id)
    WHERE roadmap_step_id IS NOT NULL;

-- My day / week screens.
CREATE INDEX ix_tasks_user_date
    ON scheduled_tasks (user_id, scheduled_date);

-- Per-roadmap analytics.
CREATE INDEX ix_tasks_roadmap_date
    ON scheduled_tasks (roadmap_id, scheduled_date)
    WHERE roadmap_id IS NOT NULL;

-- Rollover job: pending tasks whose automatic rollover is enabled.
CREATE INDEX ix_tasks_pending_rollover
    ON scheduled_tasks (scheduled_date)
    WHERE status = 'PENDING' AND auto_rollover = TRUE;

-- ---------------------------------------------------------------------
-- 12. AI generation usage log
-- ---------------------------------------------------------------------

CREATE TABLE ai_generations (
                                id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                                roadmap_id    UUID,
                                kind          TEXT        NOT NULL DEFAULT 'ROADMAP',
                                model         TEXT        NOT NULL,
                                status        TEXT        NOT NULL,
                                prompt_tokens INTEGER,
                                output_tokens INTEGER,
                                latency_ms    INTEGER,
                                error_code    TEXT,
                                created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

                                CONSTRAINT fk_ai_generations_roadmap_user
                                    FOREIGN KEY (roadmap_id, user_id)
                                        REFERENCES roadmaps (id, user_id)
                                        ON DELETE SET NULL (roadmap_id),

                                CONSTRAINT chk_ai_generations_status
                                    CHECK (status IN ('SUCCESS', 'FAILED'))
);

CREATE INDEX ix_ai_generations_user_created
    ON ai_generations (user_id, created_at DESC);

-- ---------------------------------------------------------------------
-- 13. updated_at triggers
-- ---------------------------------------------------------------------

DO $$
DECLARE
t TEXT;
BEGIN
FOR t IN
SELECT table_name
FROM information_schema.columns
WHERE table_schema = current_schema()
  AND column_name = 'updated_at'
  AND table_name IN (
                     'users',
                     'auth_identities',
                     'devices',
                     'categories',
                     'habits',
                     'roadmaps',
                     'roadmap_steps',
                     'scheduled_tasks'
    )
    LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_%s_updated_at
             BEFORE UPDATE ON %I
             FOR EACH ROW
             EXECUTE FUNCTION set_updated_at()',
            t,
            t
        );
END LOOP;
END;
$$;