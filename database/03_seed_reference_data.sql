-- CampusConnect
-- 03_seed_reference_data.sql
-- Populate educational reference data.

BEGIN;

-- ============================================
-- 1. INSTITUTIONS
-- ============================================

INSERT INTO institutions (name)
VALUES
    ('UCL'),
    ('KEA')
ON CONFLICT (name) DO NOTHING;


-- ============================================
-- 2. EDUCATIONS
-- ============================================

INSERT INTO educations (name)
VALUES
    ('Computer Science'),
    ('Software Development')
ON CONFLICT (name) DO NOTHING;


-- ============================================
-- 3. INSTITUTION EDUCATIONS
-- ============================================

INSERT INTO institution_educations (
    institution_id,
    education_id
)
SELECT
    i.id,
    e.id
FROM institutions i
CROSS JOIN educations e
WHERE i.name IN ('UCL', 'KEA')
AND e.name IN ('Computer Science', 'Software Development')
ON CONFLICT (institution_id, education_id)
DO NOTHING;

COMMIT;