import { Milestone } from "@/data/brochureData";

/**
 * Formats an ISO date string to iCalendar standard UTC string: YYYYMMDDTHHMMSSZ
 */
function formatIcsDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Generates an .ics file string for a single milestone.
 */
export function generateSingleMilestoneIcs(milestone: Milestone): string {
  const dtStart = formatIcsDate(milestone.isoDate);
  // Default duration: 1 hour for milestones, 2 days for conference
  const endDate = new Date(milestone.isoDate);
  if (milestone.isConference) {
    endDate.setDate(endDate.getDate() + 2);
  } else {
    endDate.setHours(endDate.getHours() + 1);
  }
  const dtEnd = formatIcsDate(endDate.toISOString());
  const now = formatIcsDate(new Date().toISOString());

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ETIMS 2027//NSIT Bihta Patna//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:ETIMS27-${milestone.id}@nsitbihta.ac.in`,
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:ETIMS 2027: ${milestone.title}`,
    `DESCRIPTION:${milestone.description} (Ref. NSIT/DO/NOT/128/26)`,
    'LOCATION:Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

/**
 * Generates an .ics file containing all conference milestones.
 */
export function generateAllMilestonesIcs(milestones: Milestone[]): string {
  const now = formatIcsDate(new Date().toISOString());

  const events = milestones.map(m => {
    const dtStart = formatIcsDate(m.isoDate);
    const endDate = new Date(m.isoDate);
    if (m.isConference) {
      endDate.setDate(endDate.getDate() + 2);
    } else {
      endDate.setHours(endDate.getHours() + 1);
    }
    const dtEnd = formatIcsDate(endDate.toISOString());

    return [
      'BEGIN:VEVENT',
      `UID:ETIMS27-${m.id}@nsitbihta.ac.in`,
      `DTSTAMP:${now}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:ETIMS 2027: ${m.title}`,
      `DESCRIPTION:${m.description}`,
      'LOCATION:NSIT, Amhara, Bihta, Patna – 801106, Bihar',
      'STATUS:CONFIRMED',
      'END:VEVENT'
    ].join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ETIMS 2027//NSIT Bihta Patna//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');
}

/**
 * Initiates browser download of an ICS calendar file.
 */
export function downloadIcs(filename: string, icsContent: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.ics') ? filename : `${filename}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
