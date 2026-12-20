
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  TextInput,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

import { useAuth } from '../context/AuthContext';
import { signOut } from '../api/authApi';

export default function ProfileScreen() {
  const { user } = useAuth();

  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [campus] = useState('USTP Villanueva Campus');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      setIsLoaded(false);
      setStudentName('');
      setStudentId('');
      setPhotoUri(null);

      if (!user?.id) {
        setIsLoaded(true);
        return;
      }

      const profileKey = `@tutorhub_profile_${user.id}`;

      try {
        const savedProfile = await AsyncStorage.getItem(profileKey);

        if (!isActive) return;

        if (savedProfile) {
          const profile = JSON.parse(savedProfile);

          setStudentName(
            profile.studentName ||
            user.user_metadata?.full_name ||
            ''
          );

          setStudentId(profile.studentId || '');
          setPhotoUri(profile.photoUri || null);
        } else {
          setStudentName(user.user_metadata?.full_name || '');
          setStudentId('');
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        if (isActive) {
          setIsLoaded(true);
        }
      }
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [user?.id, user?.user_metadata?.full_name]);

  const handleChoosePhoto = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'No logged-in account found.');
      return;
    }

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow TutorHub to access your photo library.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      const selectedPhoto = result.assets[0].uri;
      const profileKey = `@tutorhub_profile_${user.id}`;

      const profile = {
        studentName,
        studentId,
        photoUri: selectedPhoto,
      };

      await AsyncStorage.setItem(
        profileKey,
        JSON.stringify(profile)
      );

      setPhotoUri(selectedPhoto);

      Alert.alert('Success', 'Your profile photo has been updated.');
    } catch (error) {
      Alert.alert('Error', 'Unable to select your profile photo.');
      console.error('Photo selection error:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!studentName.trim() || !studentId.trim()) {
      Alert.alert(
        'Incomplete Information',
        'Please enter your name and student ID.'
      );
      return;
    }

    if (!user?.id) {
      Alert.alert('Error', 'No logged-in account found.');
      return;
    }

    try {
      const profile = {
        studentName: studentName.trim(),
        studentId: studentId.trim(),
        photoUri,
      };

      const profileKey = `@tutorhub_profile_${user.id}`;

      await AsyncStorage.setItem(
        profileKey,
        JSON.stringify(profile)
      );

      setStudentName(profile.studentName);
      setStudentId(profile.studentId);
      setIsEditing(false);

      Alert.alert('Success', 'Your profile has been updated.');
    } catch (error) {
      Alert.alert('Error', 'Unable to save your profile.');
      console.error('Error saving profile:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                error instanceof Error
                  ? error.message
                  : 'Unable to log out.'
              );
            }
          },
        },
      ]
    );
  };

  if (!isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.value}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.subtitle}>
          Manage your student information.
        </Text>
      </View>

      <View style={styles.profileCard}>
        <Pressable
          style={styles.avatar}
          onPress={handleChoosePhoto}
        >
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.avatarImage}
            />
          ) : (
            <Ionicons
              name="person"
              size={45}
              color="#2457C5"
            />
          )}
        </Pressable>

        <Pressable
          style={styles.photoButton}
          onPress={handleChoosePhoto}
        >
          <Ionicons
            name="camera-outline"
            size={16}
            color="#2457C5"
          />
          <Text style={styles.photoButtonText}>
            Change Profile Photo
          </Text>
        </Pressable>

        <Text style={styles.name}>
          {studentName || 'Student'}
        </Text>
        <Text style={styles.role}>Student Account</Text>
        <Text style={styles.campus}>{campus}</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>
          Personal Information
        </Text>

        {isEditing ? (
          <>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={studentName}
              onChangeText={setStudentName}
              placeholder="Enter your full name"
            />

            <Text style={styles.label}>Student ID</Text>
            <TextInput
              style={styles.input}
              value={studentId}
              onChangeText={setStudentId}
              placeholder="Enter your student ID"
            />
          </>
        ) : (
          <>
            <View style={styles.infoRow}>
              <Ionicons
                name="person-outline"
                size={20}
                color="#2457C5"
              />
              <View style={styles.infoText}>
                <Text style={styles.label}>Full Name</Text>
                <Text style={styles.value}>
                  {studentName || 'Not provided'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="#2457C5"
              />
              <View style={styles.infoText}>
                <Text style={styles.label}>Email Address</Text>
                <Text style={styles.value}>
                  {user?.email || 'No email available'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="id-card-outline"
                size={20}
                color="#2457C5"
              />
              <View style={styles.infoText}>
                <Text style={styles.label}>Student ID</Text>
                <Text style={styles.value}>
                  {studentId || 'Not provided'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="school-outline"
                size={20}
                color="#2457C5"
              />
              <View style={styles.infoText}>
                <Text style={styles.label}>Campus</Text>
                <Text style={styles.value}>{campus}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="person-circle-outline"
                size={20}
                color="#2457C5"
              />
              <View style={styles.infoText}>
                <Text style={styles.label}>Account Type</Text>
                <Text style={styles.value}>Student</Text>
              </View>
            </View>
          </>
        )}
      </View>

      {isEditing ? (
        <>
          <Pressable
            style={styles.editButton}
            onPress={handleSaveProfile}
          >
            <Ionicons
              name="save-outline"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.editButtonText}>
              Save Profile
            </Text>
          </Pressable>

          <Pressable
            style={styles.cancelEditButton}
            onPress={() => setIsEditing(false)}
          >
            <Text style={styles.cancelEditText}>
              Cancel Editing
            </Text>
          </Pressable>
        </>
      ) : (
        <Pressable
          style={styles.editButton}
          onPress={() => setIsEditing(true)}
        >
          <Ionicons
            name="create-outline"
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.editButtonText}>
            Edit Profile
          </Text>
        </Pressable>
      )}

      <Pressable
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color="#DC2626"
        />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>

      <Text style={styles.version}>
        TutorHub Version 1.0.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FB',
  },
  header: {
    paddingTop: 55,
    paddingHorizontal: 20,
    marginBottom: 20,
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
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 8,
  },
  photoButtonText: {
    color: '#2457C5',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 5,
  },
  name: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#202B45',
  },
  role: {
    fontSize: 14,
    color: '#2457C5',
    marginTop: 5,
    fontWeight: '600',
  },
  campus: {
    fontSize: 13,
    color: '#777777',
    marginTop: 5,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#202B45',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoText: {
    marginLeft: 15,
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#888888',
    marginBottom: 5,
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#202B45',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE2EF',
    borderRadius: 10,
    padding: 13,
    fontSize: 14,
    marginBottom: 18,
    color: '#202B45',
  },
  editButton: {
    backgroundColor: '#2457C5',
    marginHorizontal: 20,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  cancelEditButton: {
    marginHorizontal: 20,
    marginTop: 10,
    padding: 12,
    alignItems: 'center',
  },
  cancelEditText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  version: {
    textAlign: 'center',
    color: '#999999',
    fontSize: 12,
    marginTop: 20,
    marginBottom: 30,
  },
});
