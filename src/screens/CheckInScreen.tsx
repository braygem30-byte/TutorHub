
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  getCurrentLocation,
  calculateDistance,
  CAMPUS_LOCATION,
  CAMPUS_RADIUS_METERS,
} from '../api/locationApi';

import { saveCheckIn } from '../api/checkInsApi';

export default function CheckInScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [message, setMessage] = useState(
    'Check your location to verify campus attendance.'
  );

  const handleCheckIn = async () => {
    try {
      setIsLoading(true);
      setIsCheckedIn(false);
      setDistance(null);
      setMessage('Getting your current location...');

      const currentLocation = await getCurrentLocation();

      const calculatedDistance = calculateDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        CAMPUS_LOCATION.latitude,
        CAMPUS_LOCATION.longitude
      );

      setDistance(calculatedDistance);

      if (calculatedDistance <= CAMPUS_RADIUS_METERS) {
        setMessage('Saving your campus check-in...');

        await saveCheckIn(
          currentLocation.latitude,
          currentLocation.longitude,
          calculatedDistance
        );

        setIsCheckedIn(true);
        setMessage('Your campus check-in has been saved!');

        Alert.alert(
          'Check-in Successful!',
          'Your attendance has been saved to Supabase.'
        );
      } else {
        setIsCheckedIn(false);
        setMessage('You are outside the campus check-in area.');

        Alert.alert(
          'Check-in Unavailable',
          'You must be within 200 meters of USTP Villanueva Campus.'
        );
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to complete your check-in.'
      );

      Alert.alert(
        'Check-in Error',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Campus Check-in</Text>

      <Text style={styles.subtitle}>
        Verify your location at USTP Villanueva Campus.
      </Text>

      <View style={styles.card}>
        <Text style={styles.icon}>📍</Text>

        <Text style={styles.campusName}>
          USTP Villanueva Campus
        </Text>

        <Text style={styles.radius}>
          Allowed radius: 200 meters
        </Text>

        <View style={styles.divider} />

        <Text style={styles.message}>{message}</Text>

        {distance !== null && (
          <Text style={styles.distance}>
            Distance: {Math.round(distance)} meters
          </Text>
        )}

        {isCheckedIn && (
          <Text style={styles.success}>
            Campus check-in saved!
          </Text>
        )}

        <Pressable
          style={[
            styles.button,
            isLoading && styles.disabledButton,
          ]}
          onPress={handleCheckIn}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Check My Location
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
    fontSize: 55,
    marginBottom: 15,
  },
  campusName: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#202B45',
    textAlign: 'center',
  },
  radius: {
    fontSize: 14,
    color: '#2457C5',
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E6EF',
    width: '100%',
    marginVertical: 20,
  },
  message: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 21,
  },
  distance: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2457C5',
    marginTop: 15,
  },
  success: {
    color: '#16A34A',
    fontWeight: 'bold',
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
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
