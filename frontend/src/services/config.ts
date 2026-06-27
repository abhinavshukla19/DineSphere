// DineSphere Client Configuration Service

interface AppConfig {
  USE_MOCK: boolean;
  API_URL: string;
  WS_URL: string;
}

const USE_MOCK_ENV = import.meta.env.VITE_USE_MOCK;

export const Config: AppConfig = {
  // Safe parsing of boolean from environment variable, default to true for development out-of-the-box
  USE_MOCK: USE_MOCK_ENV === undefined ? true : String(USE_MOCK_ENV).toLowerCase() === 'true',
  
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  
  WS_URL: import.meta.env.VITE_WS_URL || 'http://localhost:5000',
};

console.log(`[DineSphere Config] Mode: ${Config.USE_MOCK ? 'MOCK SANDBOX' : 'PRODUCTION BACKEND'}`);
if (!Config.USE_MOCK) {
  console.log(`[DineSphere Config] API: ${Config.API_URL} | WS: ${Config.WS_URL}`);
}
