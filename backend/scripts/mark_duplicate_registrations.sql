-- ============================================================================
-- ETIMS 2027 — One-time script to mark existing duplicate registrations
-- ============================================================================
-- Usage:
--   1. DRY RUN:   Run only the SELECT statements below to see what would change.
--   2. APPLY:     Uncomment and run the UPDATE statement to mark duplicates as DUPLICATE.
--   3. Do NOT delete anything.
-- ============================================================================

-- STEP 1: Dry run — list delegates with more than one active (non-rejected) registration.
SELECT
  r.delegate_id,
  u.email AS delegate_email,
  COUNT(*) AS active_registration_count,
  STRING_AGG(r.id, ', ' ORDER BY r.created_at ASC) AS registration_ids_oldest_first,
  STRING_AGG(r.payment_status, ', ' ORDER BY r.created_at ASC) AS statuses_oldest_first,
  STRING_AGG(r.utr_normalized, ', ' ORDER BY r.created_at ASC) AS utrs_oldest_first,
  MIN(r.created_at) AS earliest_created_at
FROM registrations r
LEFT JOIN users u ON r.delegate_id = u.id
WHERE r.payment_status NOT IN ('REJECTED', 'CANCELLED', 'DUPLICATE')
GROUP BY r.delegate_id, u.email
HAVING COUNT(*) > 1
ORDER BY r.delegate_id;

-- STEP 2: Dry run — list the specific rows that would be marked DUPLICATE
-- (all but the earliest active registration per delegate).
WITH ranked AS (
  SELECT
    r.id,
    r.delegate_id,
    u.email AS delegate_email,
    r.payment_status AS current_status,
    r.utr_normalized,
    r.amount_paid,
    r.created_at,
    ROW_NUMBER() OVER (PARTITION BY r.delegate_id ORDER BY r.created_at ASC) AS rn
  FROM registrations r
  LEFT JOIN users u ON r.delegate_id = u.id
  WHERE r.payment_status NOT IN ('REJECTED', 'CANCELLED', 'DUPLICATE')
)
SELECT
  id AS registration_id_to_mark_duplicate,
  delegate_id,
  delegate_email,
  current_status,
  utr_normalized,
  amount_paid,
  created_at
FROM ranked
WHERE rn > 1
ORDER BY delegate_id, created_at;

-- ============================================================================
-- STEP 3: APPLY — mark all but the earliest active registration per delegate as DUPLICATE.
-- Uncomment and run ONLY after reviewing the dry-run output above.
-- ============================================================================
-- UPDATE registrations
-- SET payment_status = 'DUPLICATE',
--     verification_note = COALESCE(verification_note, 'Marked as duplicate during one-time cleanup'),
--     updated_at = NOW()
-- WHERE id IN (
--   SELECT id FROM (
--     SELECT
--       r.id,
--       ROW_NUMBER() OVER (PARTITION BY r.delegate_id ORDER BY r.created_at ASC) AS rn
--     FROM registrations r
--     WHERE r.payment_status NOT IN ('REJECTED', 'CANCELLED', 'DUPLICATE')
--   ) ranked
--   WHERE rn > 1
-- );

-- After applying, optionally verify:
-- SELECT id, delegate_id, payment_status, updated_at
-- FROM registrations
-- WHERE payment_status = 'DUPLICATE'
-- ORDER BY updated_at DESC;
-- ============================================================================
