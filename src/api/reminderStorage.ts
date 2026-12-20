
import AsyncStorage from '@react-native-async-storage/async-storage';

const REMINDER_STORAGE_KEY = '@tutorhub_booking_reminders';

type ReminderMap = {
  [bookingId: string]: string;
};

export async function saveReminderId(
  bookingId: string,
  notificationId: string
) {
  const stored = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);

  const reminders: ReminderMap = stored
    ? JSON.parse(stored)
    : {};

  reminders[bookingId] = notificationId;

  await AsyncStorage.setItem(
    REMINDER_STORAGE_KEY,
    JSON.stringify(reminders)
  );
}

export async function getReminderId(bookingId: string) {
  const stored = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);

  if (!stored) return null;

  const reminders: ReminderMap = JSON.parse(stored);

  return reminders[bookingId] || null;
}

export async function removeReminderId(bookingId: string) {
  const stored = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);

  if (!stored) return;

  const reminders: ReminderMap = JSON.parse(stored);

  delete reminders[bookingId];

  await AsyncStorage.setItem(
    REMINDER_STORAGE_KEY,
    JSON.stringify(reminders)
  );
}
