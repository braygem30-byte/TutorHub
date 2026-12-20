
import * as Location from 'expo-location';

// USTP Villanueva Campus coordinates
export const CAMPUS_LOCATION = {
  latitude: 8.576953,
  longitude: 124.785126,
};

export const CAMPUS_RADIUS_METERS = 200;

export async function getCurrentLocation() {
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  if (status !== 'granted') {
    throw new Error(
      'Location permission is required for campus check-in.'
    );
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}

export function calculateDistance(
  latitude1: number,
  longitude1: number,
  latitude2: number,
  longitude2: number
) {
  const earthRadius = 6371000;

  const toRadians = (degrees: number) =>
    (degrees * Math.PI) / 180;

  const latDifference = toRadians(latitude2 - latitude1);
  const lonDifference = toRadians(longitude2 - longitude1);

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(toRadians(latitude1)) *
      Math.cos(toRadians(latitude2)) *
      Math.sin(lonDifference / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}

export function isWithinCampus(
  latitude: number,
  longitude: number
) {
  const distance = calculateDistance(
    latitude,
    longitude,
    CAMPUS_LOCATION.latitude,
    CAMPUS_LOCATION.longitude
  );

  return distance <= CAMPUS_RADIUS_METERS;
}

