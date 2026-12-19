
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from './src/screens/HomeScreen';
import BookingsScreen from './src/screens/BookingsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import BookSessionScreen from './src/screens/BookSessionScreen';

import { BookingProvider } from './src/context/BookingContext';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <BookingProvider>
      <NavigationContainer>
        <StatusBar style="dark" />

        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,

            tabBarActiveTintColor: '#2457C5',
            tabBarInactiveTintColor: '#888888',

            tabBarStyle: {
              backgroundColor: '#FFFFFF',
              height: 65,
              paddingBottom: 10,
              paddingTop: 8,
              borderTopColor: '#E2E6EF',
            },

            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
            },

            tabBarIcon: ({ color, size, focused }) => {
              let iconName: keyof typeof Ionicons.glyphMap;

              if (route.name === 'Home') {
                iconName = focused ? 'home' : 'home-outline';
              } else if (route.name === 'My Bookings') {
                iconName = focused
                  ? 'calendar'
                  : 'calendar-outline';
              } else if (route.name === 'Profile') {
                iconName = focused
                  ? 'person'
                  : 'person-outline';
              } else {
                iconName = 'calendar-outline';
              }

              return (
                <Ionicons
                  name={iconName}
                  size={size}
                  color={color}
                />
              );
            },
          })}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
          />

          <Tab.Screen
            name="My Bookings"
            component={BookingsScreen}
          />

          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
          />

          <Tab.Screen
            name="Book Session"
            component={BookSessionScreen}
            options={{
              tabBarButton: () => null,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </BookingProvider>
  );
}
