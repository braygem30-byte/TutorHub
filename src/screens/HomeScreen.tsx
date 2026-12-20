
import React, { useMemo, useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';

import { Session } from '../types/tutoring';
import SessionCard from '../components/SessionCard';
import { useFilterStore } from '../store/filterStore';
import { useSessions } from '../hooks/useSessions';

const categories = [
  'All',
  'Math',
  'Programming',
  'Science',
  'English',
];

export default function HomeScreen() {
  const navigation = useNavigation<any>();

  const search = useFilterStore((state) => state.search);
  const selectedCategory = useFilterStore(
    (state) => state.selectedCategory
  );
  const setSearch = useFilterStore((state) => state.setSearch);
  const setSelectedCategory = useFilterStore(
    (state) => state.setSelectedCategory
  );

  const {
    data: sessions = [],
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useSessions();

  // Optimize session filtering
  const filteredSessions = useMemo(() => {
    return sessions.filter((session) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        session.subject.toLowerCase().includes(searchText) ||
        session.tutor.toLowerCase().includes(searchText);

      const matchesCategory =
        selectedCategory === 'All' ||
        session.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sessions, search, selectedCategory]);

  // Keep the session press handler stable
  const handleSessionPress = useCallback(
    (session: Session) => {
      Alert.alert(
        session.subject,
        `Tutor: ${session.tutor}\nDate: ${session.schedule}\nTime: ${session.time}\nRoom: ${session.room}\n\n${session.description}`,
        [
          { text: 'Close', style: 'cancel' },
          {
            text: 'Book Session',
            onPress: () => {
              navigation.navigate('Book Session', {
                subject: session.subject,
                tutor: session.tutor,
                date: session.schedule,
                time: session.time,
                room: session.room,
              });
            },
          },
        ]
      );
    },
    [navigation]
  );

  const renderSession = useCallback(
    ({ item }: { item: Session }) => (
      <SessionCard
        session={item}
        onPress={handleSessionPress}
      />
    ),
    [handleSessionPress]
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id}
        renderItem={renderSession}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View>
                <Text style={styles.logo}>TutorHub</Text>
                <Text style={styles.tagline}>
                  Learn together. Grow together.
                </Text>
              </View>
              <Text style={styles.headerIcon}>Tutor</Text>
            </View>

            <View style={styles.welcomeSection}>
              <Text style={styles.welcomeTitle}>
                Find Your Tutor!
              </Text>
              <Text style={styles.welcomeDescription}>
                Discover peer tutoring sessions at USTP Villanueva Campus.
              </Text>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search subject or tutor..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
            />

            <Text style={styles.sectionTitle}>Categories</Text>

            <View style={styles.categoryContainer}>
              {categories.map((category) => (
                <Pressable
                  key={category}
                  style={[
                    styles.categoryButton,
                    selectedCategory === category &&
                      styles.selectedCategoryButton,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      selectedCategory === category &&
                        styles.selectedCategoryText,
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.sessionHeading}>
              <Text style={styles.sectionTitle}>
                Available Sessions
              </Text>
              <Text style={styles.sessionCount}>
                {filteredSessions.length} found
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {isLoading ? (
              <>
                <ActivityIndicator size="large" color="#2457C5" />
                <Text style={styles.emptyText}>
                  Loading tutoring sessions...
                </Text>
              </>
            ) : isError ? (
              <>
                <Text style={styles.emptyText}>
                  Unable to load tutoring sessions.
                </Text>
                <Pressable
                  style={styles.retryButton}
                  onPress={() => refetch()}
                >
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.emptyText}>
                No tutoring sessions found. Try another search.
              </Text>
            )}
          </View>
        }
        refreshing={isRefetching}
        onRefresh={refetch}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  listContent: {
    padding: 20,
    paddingBottom: 35,
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2457C5',
  },
  tagline: {
    color: '#777',
    fontSize: 12,
    marginTop: 3,
  },
  headerIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2457C5',
  },
  welcomeSection: {
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#202B45',
  },
  welcomeDescription: {
    fontSize: 14,
    color: '#777',
    marginTop: 6,
    lineHeight: 21,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E6EF',
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#202B45',
    marginBottom: 12,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 25,
  },
  categoryButton: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E6EF',
  },
  selectedCategoryButton: {
    backgroundColor: '#2457C5',
    borderColor: '#2457C5',
  },
  categoryButtonText: {
    color: '#555',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  sessionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionCount: {
    color: '#777',
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 15,
    fontSize: 14,
  },
  retryButton: {
    backgroundColor: '#2457C5',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 15,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
