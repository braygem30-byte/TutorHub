
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';

import {
  useBookingsQuery,
  useCancelBooking,
} from '../hooks/useBookings';

import { getReminderId, removeReminderId } from '../api/reminderStorage';
import { cancelTutoringReminder } from '../api/notificationsApi';

export default function BookingsScreen() {
  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useBookingsQuery();

  const cancelMutation = useCancelBooking();

  const handleCancel = (id: string, subject: string) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your ${subject} session?`,
      [
        {
          text: 'Keep Booking',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              const notificationId = await getReminderId(id);

              if (notificationId) {
                await cancelTutoringReminder(notificationId);
                await removeReminderId(id);
              }

              await cancelMutation.mutateAsync(id);

              Alert.alert(
                'Booking Cancelled',
                'Your booking and its scheduled reminder have been cancelled.'
              );
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error
                  ? err.message
                  : 'Unable to cancel booking.'
              );
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2457C5" />
        <Text style={styles.loadingText}>Loading bookings...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>
          Unable to Load Bookings
        </Text>

        <Text style={styles.emptyText}>
          {error instanceof Error
            ? error.message
            : 'Something went wrong.'}
        </Text>

        <Pressable style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>

      <Text style={styles.subtitle}>
        Manage your tutoring sessions.
      </Text>

      <Text style={styles.count}>
        {bookings.length} Booking(s)
      </Text>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.subject}>
                {item.subject}
              </Text>

              <View
                style={[
                  styles.statusBadge,
                  item.status === 'Cancelled' &&
                    styles.cancelledBadge,
                  item.status === 'Confirmed' &&
                    styles.confirmedBadge,
                ]}
              >
                <Text style={styles.statusText}>
                  {item.status}
                </Text>
              </View>
            </View>

            <Text style={styles.detail}>
              Student: {item.studentName}
            </Text>

            <Text style={styles.detail}>
              Tutor: {item.tutor}
            </Text>

            <Text style={styles.detail}>
              Date: {item.date}
            </Text>

            <Text style={styles.detail}>
              Time: {item.time}
            </Text>

            <Text style={styles.detail}>
              Room: {item.room}
            </Text>

            {item.notes ? (
              <Text style={styles.detail}>
                Notes: {item.notes}
              </Text>
            ) : null}

            {item.status !== 'Cancelled' && (
              <Pressable
                style={styles.cancelButton}
                onPress={() => handleCancel(item.id, item.subject)}
                disabled={cancelMutation.isPending}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel Booking
                </Text>
              </Pressable>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No Bookings Yet
            </Text>

            <Text style={styles.emptyText}>
              Your tutoring bookings will appear here
              after you submit a booking request.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    paddingTop: 55,
    paddingHorizontal: 20,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  loadingText: {
    color: '#64748B',
    marginTop: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#202B45',
  },
  subtitle: {
    fontSize: 14,
    color: '#777777',
    marginTop: 6,
    marginBottom: 15,
  },
  count: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2457C5',
    marginBottom: 15,
  },
  list: {
    paddingBottom: 25,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2E6EF',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  subject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2457C5',
    flex: 1,
  },
  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  cancelledBadge: {
    backgroundColor: '#FEE2E2',
  },
  confirmedBadge: {
    backgroundColor: '#DCFCE7',
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#92400E',
  },
  detail: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  cancelButton: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  cancelButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: 'bold',
  },
  retryButton: {
    backgroundColor: '#2457C5',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 15,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 70,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#202B45',
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888888',
    lineHeight: 21,
  },
});
