/**
 * Generates an RFC 5545 iCalendar (.ics) file with daily recurring Morning & Evening
 * Adhkar reminders so the user's phone Calendar alerts them reliably even when
 * the app is completely closed and the screen is locked (Android & iOS, offline).
 */

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function buildLocalDateStamp(timeStr: string, baseDate = new Date()): {
  start: string;
  end: string;
} {
  const [hStr, mStr] = timeStr.split(':');
  const hour = Math.min(23, Math.max(0, Number.parseInt(hStr ?? '5', 10) || 0));
  const minute = Math.min(59, Math.max(0, Number.parseInt(mStr ?? '30', 10) || 0));

  const startDate = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    hour,
    minute,
    0
  );
  // If today's time already passed, schedule first occurrence starting tomorrow
  if (startDate.getTime() <= baseDate.getTime()) {
    startDate.setDate(startDate.getDate() + 1);
  }
  const endDate = new Date(startDate.getTime() + 10 * 60 * 1000);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;

  return { start: fmt(startDate), end: fmt(endDate) };
}

function formatUtcTimestamp(date: Date): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`;
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export interface CalendarReminderInput {
  morningTime: string;
  eveningTime: string;
  includeMorning?: boolean;
  includeEvening?: boolean;
}

export function generateAdhkarRemindersIcs({
  morningTime,
  eveningTime,
  includeMorning = true,
  includeEvening = true,
}: CalendarReminderInput): string {
  const now = new Date();
  const dtstamp = formatUtcTimestamp(now);
  const events: string[] = [];

  if (includeMorning) {
    const { start, end } = buildLocalDateStamp(morningTime, now);
    events.push(
      [
        'BEGIN:VEVENT',
        `UID:itmainn-morning-${morningTime.replace(':', '')}@itmainn.app`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        'RRULE:FREQ=DAILY',
        `SUMMARY:${escapeIcsText('تذكير أذكار الصباح · اطمئنّ')}`,
        `DESCRIPTION:${escapeIcsText('ابدأ يومك بحصن المسلم وطمأنينة الذكر — افتح تطبيق اطمئنّ لقراءة أذكار الصباح.')}`,
        'STATUS:CONFIRMED',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText('حان وقت أذكار الصباح')}`,
        'TRIGGER:PT0S',
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n')
    );
  }

  if (includeEvening) {
    const { start, end } = buildLocalDateStamp(eveningTime, now);
    events.push(
      [
        'BEGIN:VEVENT',
        `UID:itmainn-evening-${eveningTime.replace(':', '')}@itmainn.app`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        'RRULE:FREQ=DAILY',
        `SUMMARY:${escapeIcsText('تذكير أذكار المساء · اطمئنّ')}`,
        `DESCRIPTION:${escapeIcsText('اختم نهارك بذكر الله والسكينة — افتح تطبيق اطمئنّ لقراءة أذكار المساء.')}`,
        'STATUS:CONFIRMED',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText('حان وقت أذكار المساء')}`,
        'TRIGGER:PT0S',
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n')
    );
  }

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Itmainn//Daily Adhkar Reminders//AR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText('أذكار اطمئنّ')}`,
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadAdhkarCalendarFile(input: CalendarReminderInput): boolean {
  try {
    const ics = generateAdhkarRemindersIcs(input);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'itmainn-adhkar-reminders.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}
