-- ============================================================================
-- Read-Only Dry Run: Find Duplicate Participants
-- Purpose: Inspect users sharing the same normalized email or mobile.
-- ============================================================================

SELECT LOWER(TRIM(email)) AS normalized_email, COUNT(*) AS count, ARRAY_AGG(id) AS user_ids
FROM users
WHERE is_hidden = false OR is_hidden IS NULL
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1;

SELECT mobile, COUNT(*) AS count, ARRAY_AGG(id) AS user_ids
FROM users
WHERE mobile IS NOT NULL AND mobile != '' AND (is_hidden = false OR is_hidden IS NULL)
GROUP BY mobile
HAVING COUNT(*) > 1;
