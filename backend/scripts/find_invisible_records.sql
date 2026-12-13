-- ============================================================================
-- Dry-Run SQL Script: Find Invisible Participants & Payments
-- Purpose: Inspect records existing in base tables but missing from admin queries.
-- ============================================================================

-- 1. Find participant accounts missing from delegate profiles / view
SELECT u.id AS user_id, u.email, u.name, u.created_at,
       CASE WHEN dp.delegate_id IS NULL THEN 'Missing Profile' ELSE 'Has Profile' END AS profile_status
FROM users u
LEFT JOIN delegate_profiles dp ON u.id = dp.delegate_id
WHERE UPPER(u.role) = 'DELEGATE' AND dp.delegate_id IS NULL;

-- 2. Find payment registrations hidden or missing from registrations_visible
SELECT r.id AS registration_id, r.delegate_id, r.payment_status, r.is_hidden, r.hidden_reason, r.created_at
FROM registrations r
WHERE r.is_hidden = true OR r.payment_status IN ('REJECTED', 'CANCELLED', 'DUPLICATE');

-- 3. Count mismatch check between raw tables and visible view
SELECT 
  (SELECT COUNT(*) FROM users WHERE UPPER(role) = 'DELEGATE') AS total_delegate_users,
  (SELECT COUNT(*) FROM delegate_profiles) AS total_profiles,
  (SELECT COUNT(*) FROM registrations) AS total_registrations,
  (SELECT COUNT(*) FROM registrations_visible) AS visible_registrations;
