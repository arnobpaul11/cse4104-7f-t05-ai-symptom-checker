-- CSE4104-7F-T05 - AI Symptom Checker
-- PostgreSQL schema, implements ER diagram v2 (Week 04). Works on Supabase and local PostgreSQL 13+.
-- Run with:  npm run db:migrate   (inside backend/)   or paste into the Supabase SQL editor.

CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()

-- 1. users ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name          VARCHAR(100) NOT NULL,
  email              VARCHAR(150) NOT NULL UNIQUE,
  password_hash      VARCHAR(255) NOT NULL,
  role               VARCHAR(30)  NOT NULL DEFAULT 'USER'  CHECK (role IN ('USER','ADMIN')),
  preferred_language VARCHAR(30)  NOT NULL DEFAULT 'en'    CHECK (preferred_language IN ('bn','en')),
  is_active          BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CONSTRAINT users_email_lowercase CHECK (email = lower(email))
);

-- 2. health_profiles (1:1 with users) -------------------------------------
CREATE TABLE IF NOT EXISTS health_profiles (
  profile_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  date_of_birth       DATE CHECK (date_of_birth <= CURRENT_DATE),
  gender              VARCHAR(20),
  allergies           TEXT,
  existing_conditions TEXT,
  current_medications TEXT,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. chat_sessions ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS chat_sessions (
  session_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title          VARCHAR(150),
  language       VARCHAR(30) CHECK (language IN ('bn','en')),
  status         VARCHAR(30) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','COMPLETED')),
  followup_count INT         NOT NULL DEFAULT 0 CHECK (followup_count >= 0),
  started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at       TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_started ON chat_sessions (user_id, started_at DESC);

-- 4. messages ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
  message_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id   UUID NOT NULL REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
  sender       VARCHAR(30) NOT NULL CHECK (sender IN ('USER','AI','SYSTEM')),
  content      TEXT        NOT NULL,
  red_flag_hit BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_messages_session_created ON messages (session_id, created_at);

-- 5. assessments (1:1 with chat_sessions) ------------------------------------
CREATE TABLE IF NOT EXISTS assessments (
  assessment_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id         UUID NOT NULL UNIQUE REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
  urgency_level      VARCHAR(30) NOT NULL CHECK (urgency_level IN ('SELF_CARE','SEE_DOCTOR_SOON','EMERGENCY')),
  summary            TEXT,
  next_steps         TEXT,
  red_flag_triggered BOOLEAN     NOT NULL DEFAULT FALSE,
  red_flag_source    VARCHAR(30) NOT NULL DEFAULT 'NONE' CHECK (red_flag_source IN ('NONE','RULE','AI')),
  ai_model           VARCHAR(50),
  validation_status  VARCHAR(30) NOT NULL DEFAULT 'VALID' CHECK (validation_status IN ('VALID','RETRIED','FALLBACK')),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. assessment_conditions -----------------------------------------------------
CREATE TABLE IF NOT EXISTS assessment_conditions (
  condition_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id  UUID NOT NULL REFERENCES assessments(assessment_id) ON DELETE CASCADE,
  condition_name VARCHAR(150) NOT NULL,
  explanation    TEXT,
  rank_order     INT
);
CREATE INDEX IF NOT EXISTS idx_conditions_assessment ON assessment_conditions (assessment_id);

-- 7. feedback (one rating per user per assessment) -----------------------------
CREATE TABLE IF NOT EXISTS feedback (
  feedback_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(assessment_id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  rating        VARCHAR(30) NOT NULL CHECK (rating IN ('UP','DOWN')),
  comment       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT feedback_one_per_user UNIQUE (assessment_id, user_id)
);

-- 8. red_flag_rules (survive if the creating admin is deleted) ------------------
CREATE TABLE IF NOT EXISTS red_flag_rules (
  rule_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by  UUID REFERENCES users(user_id) ON DELETE SET NULL,
  pattern     VARCHAR(200) NOT NULL CHECK (length(trim(pattern)) > 0),
  language    VARCHAR(30) CHECK (language IN ('bn','en')),
  description TEXT,
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. system_content (one text per type and language) ----------------------------
CREATE TABLE IF NOT EXISTS system_content (
  content_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  updated_by   UUID REFERENCES users(user_id) ON DELETE SET NULL,
  content_type VARCHAR(30) NOT NULL CHECK (content_type IN ('DISCLAIMER','SAFETY_NOTICE')),
  language     VARCHAR(30) NOT NULL CHECK (language IN ('bn','en')),
  body         TEXT        NOT NULL,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT system_content_one_per_type_lang UNIQUE (content_type, language)
);
