
import { Booking } from '../context/BookingContext';

function convertTimeToMinutes(time: string): number | null {
  const match = time.trim().match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
  );

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes > 59) {
    return null;
  }

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function getTimeRange(time: string) {
  const parts = time.split('-');

  if (parts.length !== 2) return null;

  const start = convertTimeToMinutes(parts[0]);
  const end = convertTimeToMinutes(parts[1]);

  if (start === null || end === null || end <= start) {
    return null;
  }

  return { start, end };
}

export function hasBookingConflict(
  newBooking: Pick<Booking, 'date' | 'time'>,
  existingBookings: Booking[]
): boolean {
  const newRange = getTimeRange(newBooking.time);

  if (!newRange) return false;

  return existingBookings.some((booking) => {
    if (
      booking.date !== newBooking.date ||
      booking.status === 'Cancelled'
    ) {
      return false;
    }

    const existingRange = getTimeRange(booking.time);

    if (!existingRange) return false;

    return (
      newRange.start < existingRange.end &&
      existingRange.start < newRange.end
    );
  });
}
