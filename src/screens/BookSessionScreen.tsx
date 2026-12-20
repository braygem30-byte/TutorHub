
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';

import { useRoute, useNavigation } from '@react-navigation/native';

import {
  useCreateBooking,
  useBookingsQuery,
} from '../hooks/useBookings';

import { hasBookingConflict } from '../api/bookingConflict';
import { scheduleBookingReminder } from '../api/notificationsApi';
import { saveReminderId } from '../api/reminderStorage';

export default function BookSessionScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const createBookingMutation = useCreateBooking();
  const bookingsQuery = useBookingsQuery();

  const {
    subject = '',
    tutor = '',
    date = '',
    time = '',
    room = '',
  } = route.params || {};

  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [notes, setNotes] = useState('');

  const handleBooking = async () => {
    if (!studentName.trim() || !studentId.trim()) {
      Alert.alert(
        'Incomplete Form',
        'Please enter your name and student ID.'
      );
      return;
    }

    if (bookingsQuery.isLoading) {
      Alert.alert(
        'Please Wait',
        'Loading existing bookings. Try again shortly.'
      );
      return;
    }

    if (bookingsQuery.isError || !bookingsQuery.data) {
      Alert.alert(
        'Unable to Check Schedule',
        'Could not load existing bookings. Please try again.'
      );
      return;
    }

    const conflict = hasBookingConflict(
      { date, time },
      bookingsQuery.data
    );

    if (conflict) {
      Alert.alert(
        'Schedule Conflict',
        'You already have an active tutoring booking that overlaps with this schedule. Please choose another session.'
      );
      return;
    }

    try {
      const bookingResult =
        await createBookingMutation.mutateAsync({
          studentName: studentName.trim(),
          studentId: studentId.trim(),
          subject,
          tutor,
          date,
          time,
          room,
          notes: notes.trim(),
          status: 'Pending',
        });

      let reminderMessage =
        'Your tutoring session has been saved to Supabase.';

      try {
        const notificationId =
          await scheduleBookingReminder(
            subject,
            date,
            time
          );

        if (notificationId) {
          await saveReminderId(
            bookingResult.id,
            notificationId
          );

          reminderMessage +=
            '\n\nA reminder has been scheduled one hour before your session.';
        } else {
          reminderMessage +=
            '\n\nNo reminder was scheduled because the reminder time has already passed.';
        }
      } catch {
        reminderMessage +=
          '\n\nYour booking was saved, but the reminder could not be scheduled.';
      }

      Alert.alert(
        'Booking Submitted!',
        reminderMessage,
        [
          {
            text: 'View My Bookings',
            onPress: () =>
              navigation.navigate('My Bookings'),
          },
        ]
      );

      setStudentName('');
      setStudentId('');
      setNotes('');
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        Book a Tutoring Session
      </Text>

      <Text style={styles.subtitle}>
        Review your selected session and enter your information.
      </Text>

      <View style={styles.sessionCard}>
        <Text style={styles.cardTitle}>
          Selected Session
        </Text>

        <Text style={styles.infoLabel}>Subject</Text>
        <Text style={styles.infoValue}>
          {subject || 'Not selected'}
        </Text>

        <Text style={styles.infoLabel}>Tutor</Text>
        <Text style={styles.infoValue}>
          {tutor || 'Not selected'}
        </Text>

        <Text style={styles.infoLabel}>Date</Text>
        <Text style={styles.infoValue}>
          {date || 'Not selected'}
        </Text>

        <Text style={styles.infoLabel}>Time</Text>
        <Text style={styles.infoValue}>
          {time || 'Not selected'}
        </Text>

        <Text style={styles.infoLabel}>Room</Text>
        <Text style={styles.infoValue}>
          {room || 'Not selected'}
        </Text>
      </View>

      <Text style={styles.label}>Student Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={studentName}
        onChangeText={setStudentName}
      />

      <Text style={styles.label}>Student ID *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your student ID"
        value={studentId}
        onChangeText={setStudentId}
      />

      <Text style={styles.label}>
        Additional Notes (Optional)
      </Text>

      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Write your message here..."
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <Pressable
        style={[
          styles.button,
          createBookingMutation.isPending &&
            styles.disabledButton,
        ]}
        onPress={handleBooking}
        disabled={createBookingMutation.isPending}
      >
        <Text style={styles.buttonText}>
          {createBookingMutation.isPending
            ? 'Submitting...'
            : 'Submit Booking'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F5F7FC',
    padding: 22,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#777777',
    marginBottom: 20,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E6EF',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 8,
  },
  infoValue: {
    fontSize: 15,
    color: '#202B45',
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE2EF',
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
  },
  notesInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#2457C5',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
