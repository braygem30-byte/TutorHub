
const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function getNextSessionDate(
  weekday: string,
  timeRange: string
): Date | null {
  const targetDay = WEEKDAYS.indexOf(weekday);

  if (targetDay === -1) {
    return null;
  }

  const startTime = timeRange.split('-')[0]?.trim();

  const match = startTime?.match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
  );

  if (!match) {
    return null;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes > 59) {
    return null;
  }

  if (period === 'PM' && hours !== 12) {
    hours += 12;
  }

  if (period === 'AM' && hours === 12) {
    hours = 0;
  }

  const now = new Date();
  const sessionDate = new Date(now);

  let daysUntil = (targetDay - now.getDay() + 7) % 7;

  sessionDate.setDate(now.getDate() + daysUntil);
  sessionDate.setHours(hours, minutes, 0, 0);

  if (sessionDate.getTime() <= now.getTime()) {
    sessionDate.setDate(sessionDate.getDate() + 7);
  }

  return sessionDate;
}

