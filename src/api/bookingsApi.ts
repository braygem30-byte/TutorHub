
import { supabase } from '../lib/supabase';
import { Booking } from '../context/BookingContext';

export async function getBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data.map((item) => ({
    id: item.id,
    studentName: item.student_name,
    studentId: item.student_id,
    subject: item.subject,
    tutor: item.tutor,
    date: item.date,
    time: item.time,
    room: item.room,
    notes: item.notes || '',
    status: item.status,
  }));
}

export async function createBooking(
  booking: Omit<Booking, 'id'>
): Promise<{ id: string }> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(userError.message);
  }

  if (!user) {
    throw new Error('You must be logged in to book a session.');
  }

  const { data, error } = await supabase
    .from('bookings')
    .insert({
      user_id: user.id,
      student_name: booking.studentName,
      student_id: booking.studentId,
      subject: booking.subject,
      tutor: booking.tutor,
      date: booking.date,
      time: booking.time,
      room: booking.room,
      notes: booking.notes,
      status: booking.status,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function cancelBooking(id: string) {
  const { error } = await supabase
    .from('bookings')
    .update({ status: 'Cancelled' })
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}
