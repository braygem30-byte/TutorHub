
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
import { useBookings } from '../context/BookingContext';

export default function BookSessionScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const { addBooking } = useBookings();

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

  const handleBooking = () => {
    if (!studentName.trim() || !studentId.trim()) {
      Alert.alert(
        'Incomplete Form',
        'Please enter your name and student ID.'
      );
      return;
    }

    const newBooking = {
      id: Date.now().toString(),
      studentName: studentName.trim(),
      studentId: studentId.trim(),
      subject,
      tutor,
      date,
      time,
      room,
      notes: notes.trim(),
      status: 'Pending' as const,
    };

    addBooking(newBooking);

    Alert.alert(
      'Booking Submitted!',
      'Your tutoring session has been added to My Bookings.',
      [
        {
          text: 'View My Bookings',
          onPress: () => navigation.navigate('My Bookings'),
        },
      ]
    );

    setStudentName('');
    setStudentId('');
    setNotes('');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Book a Tutoring Session</Text>

      <Text style={styles.subtitle}>
        Review your selected session and enter your information.
      </Text>

      <View style={styles.sessionCard}>
        <Text style={styles.cardTitle}>Selected Session</Text>

        <Text style={styles.infoLabel}>Subject</Text>
        <Text style={styles.infoValue}>{subject || 'Not selected'}</Text>

        <Text style={styles.infoLabel}>Tutor</Text>
        <Text style={styles.infoValue}>{tutor || 'Not selected'}</Text>

        <Text style={styles.infoLabel}>Date</Text>
        <Text style={styles.infoValue}>{date || 'Not selected'}</Text>

        <Text style={styles.infoLabel}>Time</Text>
        <Text style={styles.infoValue}>{time || 'Not selected'}</Text>

        <Text style={styles.infoLabel}>Room</Text>
        <Text style={styles.infoValue}>{room || 'Not selected'}</Text>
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

      <Text style={styles.label}>Additional Notes (Optional)</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Write your message here..."
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <Pressable style={styles.button} onPress={handleBooking}>
        <Text style={styles.buttonText}>Submit Booking</Text>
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
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
