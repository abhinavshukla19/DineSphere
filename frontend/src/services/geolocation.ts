// Geolocation Service

export interface Coordinate {
  lat: number;
  lng: number;
}

// Fixed delivery zone: Viman Nagar, Pune (device GPS is intentionally not used).
export const DEFAULT_COORDINATE: Coordinate = {
  lat: 18.5679,
  lng: 73.9143
};

/**
 * Calculates the distance between two coordinates in kilometers using the Haversine formula.
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Number(distance.toFixed(1)); // round to 1 decimal place
}

/**
 * Get current browser location with multi-stage fallbacks:
 * 1. High-accuracy GPS/Hardware Geolocation (fresh, 6s timeout)
 * 2. Low-accuracy cached network Geolocation (browser location, 8s timeout)
 * 3. IP Geolocation (via ipapi.co, 3s abort timeout)
 * 4. Fallback coordinate (Viman Nagar, Pune)
 */
export function getCurrentLocation(): Promise<Coordinate> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(DEFAULT_COORDINATE);
      return;
    }

    // Stage 1: High Accuracy GPS (preferred for mobile)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (highAccuracyError) => {
        console.warn('High accuracy geolocation failed. Trying low accuracy...', highAccuracyError);

        // Stage 2: Low Accuracy Network Location (faster and more reliable on desktops)
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
          },
          (lowAccuracyError) => {
            console.warn('Low accuracy geolocation failed. Querying IP location...', lowAccuracyError);

            // Stage 3: IP Geolocation (good for desktops with disabled GPS or blocked permissions)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);

            fetch('https://ipapi.co/json/', { signal: controller.signal })
              .then((res) => {
                if (!res.ok) throw new Error('IP geo API response error');
                return res.json();
              })
              .then((data) => {
                clearTimeout(timeoutId);
                if (data.latitude && data.longitude) {
                  resolve({
                    lat: Number(data.latitude),
                    lng: Number(data.longitude)
                  });
                } else {
                  resolve(DEFAULT_COORDINATE);
                }
              })
              .catch((ipError) => {
                clearTimeout(timeoutId);
                console.error('All geolocation stages failed. Falling back to default coordinate.', ipError);
                resolve(DEFAULT_COORDINATE);
              });
          },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
        );
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
    );
  });
}

