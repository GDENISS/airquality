// Configuration for air quality data sources
export const AIR_QUALITY_CONFIG = {
  // AirQo API configuration
  apiType: 'airqo', // 'airqo' or 'flask'
  airqoApiToken: import.meta.env.VITE_AIRQO_API_TOKEN || 'KEJU2R1TYJTG2WE8',
  airqoBaseUrl: import.meta.env.VITE_AIRQO_API_BASE_URL || 'https://api.airqo.net/api/v2',
  
  // Nairobi city filter
  cityName: 'Nairobi',
  countryName: 'Kenya',
  
  // Flask API endpoint (fallback)
  flaskApiUrl: import.meta.env.VITE_FLASK_API_URL || 'http://127.0.0.1:5000/api/stations',
  
  // Auto-refresh interval in milliseconds (default: 5 minutes)
  refreshInterval: 300000,
  
  // Enable/disable auto-refresh
  autoRefresh: true,
  
  // Fallback to static data if API fails
  useFallback: true,
};
