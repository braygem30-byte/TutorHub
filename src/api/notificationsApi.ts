
import * as Notifications from 'expo-notifications';
import { getNextSessionDate } from './reminderDate';

export async function requestNotificationPermission() {
  const currentPermission = await Notifications.getPermissionsAsync();

  if (currentPermission.granted) {
    return true;
  }

  const permission = await Notifications.requestPermissionsAsync();

  return permission.granted;
}

export async function scheduleTutoringReminder(
  title: string,
  body: string,
  reminderDate: Date
) {
  const hasPermission = await requestNotificationPermission();

  if (!hasPermission) {
    throw new Error('Notification permission was not granted.');
  }

  if (reminderDate.getTime() <= Date.now()) {
    throw new Error('Reminder date must be in the future.');
  }

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });

  return notificationId;
}

export async function scheduleBookingReminder(
  subject: string,
  weekday: string,
  time: string
) {
  const sessionDate = getNextSessionDate(weekday, time);

  if (!sessionDate) {
    throw new Error('Invalid session day or time.');
  }

  const reminderDate = new Date(
    sessionDate.getTime() - 60 * 60 * 1000
  );

  if (reminderDate.getTime() <= Date.now()) {
    return null;
  }

  return scheduleTutoringReminder(
    'TutorHub Tutoring Reminder',
    `Your ${subject} tutoring session starts in 1 hour.`,
    reminderDate
  );
}

export async function cancelTutoringReminder(
  notificationId: string
) {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId
  );
}
