// Leaflet marker icons, defined as divIcons to bypass bundler path issues with
// Leaflet's default PNG markers. Shared by every map in the app.

import L from 'leaflet';

export const customerIcon = L.divIcon({
  html: `<div style="background-color: #3b82f6; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(59, 130, 246, 0.8);"></div>`,
  className: 'custom-leaflet-icon',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export const restaurantIcon = L.divIcon({
  html: `<div style="background-color: #ef4444; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(239, 68, 68, 0.8); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; color: white;">R</div>`,
  className: 'custom-leaflet-icon',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

export const courierIcon = L.divIcon({
  html: `<div style="background-color: #fab82e; width: 22px; height: 22px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(250, 184, 46, 0.9); display: flex; align-items: center; justify-content: center; font-size: 12px;">🚴</div>`,
  className: 'custom-leaflet-icon',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});
