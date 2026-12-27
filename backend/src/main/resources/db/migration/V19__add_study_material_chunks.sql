CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE study_chunks (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    material_id UUID        NOT NULL,
    content     TEXT        NOT NULL,
    embedding   vector(768) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX ix_study_chunks_material ON study_chunks (user_id, material_id);
