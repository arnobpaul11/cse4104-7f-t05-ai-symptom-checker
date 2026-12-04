-- Seed data (idempotent: safe to run more than once).
-- The admin account is NOT created here because its password must be hashed by the app.
-- It is created by `npm run db:seed` (backend/scripts/seed.js) from ADMIN_EMAIL / ADMIN_PASSWORD in .env.

-- Disclaimer and safety notice, Bangla and English (FR-22, FR-33)
INSERT INTO system_content (content_type, language, body) VALUES
 ('DISCLAIMER','en','This is an information and guidance tool only. It does not give a medical diagnosis and does not replace a licensed doctor. In an emergency, seek medical care immediately.'),
 ('DISCLAIMER','bn','এটি শুধুমাত্র তথ্য ও দিকনির্দেশনামূলক একটি টুল। এটি চিকিৎসা নির্ণয় করে না এবং লাইসেন্সপ্রাপ্ত ডাক্তারের বিকল্প নয়। জরুরি অবস্থায় অবিলম্বে চিকিৎসা সহায়তা নিন।'),
 ('SAFETY_NOTICE','en','If you have chest pain, severe difficulty breathing, sudden weakness, heavy bleeding or loss of consciousness, go to the nearest hospital now. Do not wait for this tool.'),
 ('SAFETY_NOTICE','bn','বুকে ব্যথা, তীব্র শ্বাসকষ্ট, হঠাৎ দুর্বলতা, প্রচণ্ড রক্তপাত বা অজ্ঞান হয়ে যাওয়ার মতো লক্ষণ থাকলে অপেক্ষা না করে এখনই নিকটস্থ হাসপাতালে যান।')
ON CONFLICT (content_type, language) DO NOTHING;

-- Starter red-flag rules (Layer 1). Shahriar extends this list in Week 08 (EN/BN word list).
INSERT INTO red_flag_rules (pattern, language, description)
SELECT v.pattern, v.language, v.description
FROM (VALUES
  ('chest pain',               'en', 'Possible cardiac emergency'),
  ('difficulty breathing',     'en', 'Possible respiratory emergency'),
  ('can''t breathe',           'en', 'Possible respiratory emergency'),
  ('unconscious',              'en', 'Loss of consciousness'),
  ('heavy bleeding',           'en', 'Severe bleeding'),
  ('suicidal',                 'en', 'Self-harm risk'),
  ('বুকে ব্যথা',               'bn', 'সম্ভাব্য হৃদরোগজনিত জরুরি অবস্থা'),
  ('শ্বাসকষ্ট',                'bn', 'সম্ভাব্য শ্বাসজনিত জরুরি অবস্থা'),
  ('অজ্ঞান',                   'bn', 'জ্ঞান হারানো'),
  ('প্রচণ্ড রক্তপাত',          'bn', 'তীব্র রক্তপাত'),
  ('আত্মহত্যা',                'bn', 'আত্মক্ষতির ঝুঁকি')
) AS v(pattern, language, description)
WHERE NOT EXISTS (SELECT 1 FROM red_flag_rules r WHERE r.pattern = v.pattern AND r.language = v.language);
