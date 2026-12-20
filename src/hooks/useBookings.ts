
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import {
  getBookings,
  createBooking,
  cancelBooking,
} from '../api/bookingsApi';

import { Booking } from '../context/BookingContext';

export function useBookingsQuery() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: getBookings,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (booking: Omit<Booking, 'id'>) =>
      createBooking(booking),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}
