-- ============================================================================
-- ETIMS 2027 — Fix Milestones Script (Dry Run & Safe Update)
-- Notice Reference: NSIT/DO/NOT/128/26
-- Instructions: Run dry-run SELECTs first to inspect current state, then uncomment UPDATE.
-- Do not run on production database until reviewed.
-- ============================================================================

-- 1. DRY RUN: Print current milestones
SELECT id, title, date_formatted, type, is_hidden, sort_order FROM milestones ORDER BY sort_order ASC;

-- 2. DRY RUN: Identify duplicate or stray 15 Mar rows to be hidden
SELECT id, title, date_formatted, 'WILL HIDE (DUPLICATE OR STRAY)' AS action
FROM milestones
WHERE title ILIKE '%15 mar%' 
   OR title ILIKE '%abstract submission%'
   OR id IN ('m-1', 'm-2', 'm-3', 'm-4', 'm-5', 'm-6')
   OR id NOT IN ('call-for-papers', 'full-paper', 'acceptance', 'camera-ready', 'early-reg', 'final-reg', 'conference');

-- 3. HIDE STRAY / DUPLICATE ROWS (No hard deletes)
UPDATE milestones
SET is_hidden = true, hidden_reason = 'DUPLICATE_OR_STRAY', hidden_at = to_char(NOW(), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE title ILIKE '%15 mar%' 
   OR title ILIKE '%abstract submission%'
   OR id IN ('m-1', 'm-2', 'm-3', 'm-4', 'm-5', 'm-6');

-- 4. UPSERT OFFICIAL BROCHURE MILESTONES (7 items with stable unique keys)
INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order, is_hidden)
VALUES 
  ('call-for-papers', 'Call for Papers', 'January 2027', 'January 2027', '2027-01-15T00:00:00+05:30', 'PROVISIONAL', 'Official release of call for research submissions across all 8 technical tracks.', 0, 1, false),
  ('full-paper', 'Full Paper Submission Deadline', '30 March 2027', '30 March 2027', '2027-03-30T23:59:59+05:30', 'PROVISIONAL', 'Full-length paper submission', 0, 2, false),
  ('acceptance', 'Acceptance Notification', '31 May 2027', '31 May 2027', '2027-05-31T23:59:59+05:30', 'PROVISIONAL', 'Communication of screening and peer review results to corresponding authors.', 0, 3, false),
  ('camera-ready', 'Camera-Ready Submission', '20 June 2027', '20 June 2027', '2027-06-20T23:59:59+05:30', 'PROVISIONAL', 'Final revised paper submission incorporating reviewer recommendations.', 0, 4, false),
  ('early-reg', 'Early Registration Deadline', '20 June 2027', '20 June 2027', '2027-06-20T23:59:59+05:30', 'PROVISIONAL', 'Concessional early-bird fee deadline for all delegate categories.', 0, 5, false),
  ('final-reg', 'Final Registration Deadline', '10 July 2027', '10 July 2027', '2027-07-10T23:59:59+05:30', 'PROVISIONAL', 'Final deadline for authors and attendees to complete registration.', 0, 6, false),
  ('conference', 'Conference Dates', '23–24 July 2027', '23–24 July 2027', '2027-07-23T09:00:00+05:30', 'TENTATIVE', 'Inaugural ceremony, keynote addresses, parallel technical sessions, and awards at NSIT Bihta.', 1, 7, false)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  date = EXCLUDED.date,
  date_formatted = EXCLUDED.date_formatted,
  iso_date = EXCLUDED.iso_date,
  type = EXCLUDED.type,
  description = EXCLUDED.description,
  is_conference = EXCLUDED.is_conference,
  sort_order = EXCLUDED.sort_order,
  is_hidden = false;

-- 5. VERIFY FINAL VISIBLE MILESTONES
SELECT id, title, date_formatted, type, sort_order FROM milestones WHERE is_hidden = false ORDER BY sort_order ASC;
