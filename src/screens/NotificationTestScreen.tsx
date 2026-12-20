
import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { scheduleTutoringReminder } from '../api/notificationsApi';

export default function NotificationTestScreen() {
  const [isLoading, setIsLoading] = useState(false);

  const handleTestNotification = async () => {
    try {
      setIsLoading(true);

      const reminderDate = new Date(Date.now() + 10 * 1000);

      await scheduleTutoringReminder(
        'TutorHub Reminder',
        'This is a test notification for your tutoring session.',
        reminderDate
      );

      Alert.alert(
        'Reminder Scheduled',
        'A test notification will appear in 10 seconds.'
      );
    } catch (error) {
      Alert.alert(
        'Notification Error',
        error instanceof Error
          ? error.message
          : 'Unable to schedule notification.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notification Test</Text>

      <Text style={styles.subtitle}>
        Test your TutorHub tutoring reminders.
      </Text>

      <View style={styles.card}>
        <Text style={styles.icon}>🔔</Text>

        <Text style={styles.heading}>
          Test Local Notification
        </Text>

        <Text style={styles.description}>
          Tap the button to schedule a notification that appears
          after 10 seconds.
        </Text>

        <Pressable
          style={[styles.button, isLoading && styles.disabled]}
          onPress={handleTestNotification}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Send Test Notification
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#202B45',
  },
  subtitle: {
    fontSize: 14,
    color: '#777777',
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
  },
  icon: {
    fontSize: 50,
    marginBottom: 15,
  },
  heading: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#202B45',
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 12,
  },
  button: {
    backgroundColor: '#2457C5',
    width: '100%',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
