
import { hasBookingConflict } from '../src/api/bookingConflict';
import { Booking } from '../src/context/BookingContext';

const existingBookings: Booking[] = [
  {
    id: '1',
    studentName: 'Student One',
    studentId: '2026-001',
    subject: 'Mathematics',
    tutor: 'Tutor A',
    date: 'Monday',
    time: '9:00 AM - 10:30 AM',
    room: 'Room 101',
    notes: '',
    status: 'Pending',
  },
];

describe('Booking Conflict Detection', () => {
  test('detects overlapping bookings', () => {
    expect(
      hasBookingConflict(
        {
          date: 'Monday',
          time: '10:00 AM - 11:00 AM',
        },
        existingBookings
      )
    ).toBe(true);
  });

  test('allows bookings with different weekdays', () => {
    expect(
      hasBookingConflict(
        {
          date: 'Tuesday',
          time: '9:00 AM - 10:00 AM',
        },
        existingBookings
      )
    ).toBe(false);
  });

  test('allows bookings with non-overlapping times', () => {
    expect(
      hasBookingConflict(
        {
          date: 'Monday',
          time: '11:00 AM - 12:00 PM',
        },
        existingBookings
      )
    ).toBe(false);
  });

  test('ignores cancelled bookings', () => {
    const cancelledBookings: Booking[] = [
      {
        ...existingBookings[0],
        status: 'Cancelled',
      },
    ];

    expect(
      hasBookingConflict(
        {
          date: 'Monday',
          time: '9:30 AM - 10:00 AM',
        },
        cancelledBookings
      )
    ).toBe(false);
  });

  test('allows a booking when no existing bookings exist', () => {
    expect(
      hasBookingConflict(
        {
          date: 'Monday',
          time: '9:00 AM - 10:00 AM',
        },
        []
      )
    ).toBe(false);
  });

  test('rejects invalid time formats', () => {
    expect(
      hasBookingConflict(
        {
          date: 'Monday',
          time: 'invalid time',
        },
        existingBookings
      )
    ).toBe(false);
  });

  test('allows bookings with invalid weekdays if no matching day exists', () => {
    expect(
      hasBookingConflict(
        {
          date: 'Someday',
          time: '9:00 AM - 10:00 AM',
        },
        existingBookings
      )
    ).toBe(false);
  });

  test('allows bookings that start when another booking ends', () => {
    expect(
      hasBookingConflict(
        {
          date: 'Monday',
          time: '10:30 AM - 11:30 AM',
        },
        existingBookings
      )
    ).toBe(false);
  });
});
