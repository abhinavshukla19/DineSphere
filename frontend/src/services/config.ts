// DineSphere Client Configuration Service
// The app is fully backend-driven: all data is served from the API + MongoDB.

interface AppConfig {
  API_URL: string;
  WS_URL: string;
}

export const Config: AppConfig = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  WS_URL: import.meta.env.VITE_WS_URL || 'http://localhost:5000',
};

console.log(`[DineSphere Config] API: ${Config.API_URL} | WS: ${Config.WS_URL}`);
