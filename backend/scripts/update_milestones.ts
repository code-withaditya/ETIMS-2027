const { Pool } = require('pg');
require('dotenv').config({ path: '../.env' });
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Clear existing milestones
    await client.query('DELETE FROM milestones');

    const exactMilestones = [
      {
        id: 'call-for-papers',
        title: 'Call for Papers',
        date: 'January 2027',
        date_formatted: 'Jan 2027',
        iso_date: '2027-01-15T00:00:00+05:30',
        type: 'CONFIRMED',
        description: 'Official release of call for research submissions across all 8 technical tracks.',
        is_conference: 0,
        sort_order: 1
      },
      {
        id: 'full-paper',
        title: 'Full Paper Submission',
        date: '30 March 2027',
        date_formatted: '30 Mar 2027',
        iso_date: '2027-03-30T23:59:59+05:30',
        type: 'CONFIRMED',
        description: 'Full-length paper submission deadline for registered participants and authors.',
        is_conference: 0,
        sort_order: 2
      },
      {
        id: 'acceptance',
        title: 'Acceptance Notification',
        date: '31 May 2027',
        date_formatted: '31 May 2027',
        iso_date: '2027-05-31T23:59:59+05:30',
        type: 'CONFIRMED',
        description: 'Communication of screening and peer review results to corresponding participant authors.',
        is_conference: 0,
        sort_order: 3
      },
      {
        id: 'camera-ready',
        title: 'Camera-Ready Submission',
        date: '20 June 2027',
        date_formatted: '20 June 2027',
        iso_date: '2027-06-20T23:59:59+05:30',
        type: 'CONFIRMED',
        description: 'Final revised paper submission incorporating reviewer recommendations for participants.',
        is_conference: 0,
        sort_order: 4
      },
      {
        id: 'early-reg',
        title: 'Early Registration Deadline',
        date: '20 June 2027',
        date_formatted: '20 June 2027',
        iso_date: '2027-06-20T23:59:59+05:30',
        type: 'CONFIRMED',
        description: 'Concessional early-bird fee deadline for all registered participant categories.',
        is_conference: 0,
        sort_order: 5
      },
      {
        id: 'final-reg',
        title: 'Final Registration Deadline',
        date: '10 July 2027',
        date_formatted: '10 July 2027',
        iso_date: '2027-07-10T23:59:59+05:30',
        type: 'CONFIRMED',
        description: 'Final deadline for authors and attendees to complete registration and payment.',
        is_conference: 0,
        sort_order: 6
      },
      {
        id: 'conference',
        title: 'Conference',
        date: '23–24 July 2027',
        date_formatted: '23–24 July 2027',
        iso_date: '2027-07-23T09:00:00+05:30',
        type: 'CONFIRMED',
        description: 'Inaugural ceremony, keynote addresses, parallel technical sessions, and awards at NSIT Bihta for participants.',
        is_conference: 1,
        sort_order: 7
      }
    ];

    for (const m of exactMilestones) {
      await client.query(
        `INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order, is_hidden)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false)`,
        [m.id, m.title, m.date, m.date_formatted, m.iso_date, m.type, m.description, m.is_conference, m.sort_order]
      );
    }

    await client.query('COMMIT');
    console.log('[Migration] Successfully updated milestones with the exact 7 brochure entries.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Migration Error]:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(console.error);
