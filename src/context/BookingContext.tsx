
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type Booking = {
  id: string;
  studentName: string;
  studentId: string;
  subject: string;
  tutor: string;
  date: string;
  time: string;
  room: string;
  notes: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
};

type BookingContextType = {
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
  cancelBooking: (id: string) => void;
};

const STORAGE_KEY = '@tutorhub_bookings';

const BookingContext = createContext<BookingContextType | undefined>(
  undefined
);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const savedBookings = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedBookings !== null) {
          setBookings(JSON.parse(savedBookings));
        }
      } catch (error) {
        console.error('Error loading bookings:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadBookings();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const saveBookings = async () => {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(bookings)
        );
      } catch (error) {
        console.error('Error saving bookings:', error);
      }
    };

    saveBookings();
  }, [bookings, isLoaded]);

  const addBooking = (booking: Booking) => {
    setBookings((currentBookings) => [booking, ...currentBookings]);
  };

  const cancelBooking = (id: string) => {
    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === id
          ? { ...booking, status: 'Cancelled' }
          : booking
      )
    );
  };

  return (
    <BookingContext.Provider
      value={{ bookings, addBooking, cancelBooking }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error('useBookings must be used inside BookingProvider');
  }

  return context;
}
