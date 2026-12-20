
import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { useQuery } from '@tanstack/react-query';
import { getMyCheckIns } from '../api/checkInsApi';

export default function CheckInHistoryScreen() {
  const {
    data: checkIns = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['check-ins'],
    queryFn: getMyCheckIns,
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2457C5" />
        <Text style={styles.loadingText}>Loading check-in history...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Unable to load history.</Text>
        <Text style={styles.retry} onPress={() => refetch()}>
          Tap here to try again.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Check-in History</Text>
      <Text style={styles.subtitle}>
        Your previous successful campus check-ins.
      </Text>

      <FlatList
        data={checkIns}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={refetch}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📍</Text>
            <Text style={styles.emptyTitle}>No check-ins yet</Text>
            <Text style={styles.emptyText}>
              Your successful campus check-ins will appear here.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.campus}>{item.campus_name}</Text>
            <Text style={styles.distance}>
              Distance: {Math.round(item.distance_m)} meters
            </Text>
            <Text style={styles.date}>
              {new Date(item.checked_in_at).toLocaleString()}
            </Text>
          </View>
        )}
      />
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FB',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    color: '#64748B',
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
    padding: 18,
    borderRadius: 14,
    marginBottom: 12,
  },
  campus: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#202B45',
  },
  distance: {
    fontSize: 14,
    color: '#2457C5',
    marginTop: 8,
  },
  date: {
    fontSize: 12,
    color: '#777777',
    marginTop: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
    marginTop: 40,
  },
  emptyIcon: {
    fontSize: 45,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#202B45',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#777777',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  retry: {
    color: '#2457C5',
    marginTop: 12,
    fontWeight: 'bold',
  },
});
