export const NAIROBI_CENTER = {
  longitude: 36.8219,
  latitude: -1.2921,
};

export const DEFAULT_CAMERA = {
  position: {
    x: NAIROBI_CENTER.longitude,
    y: NAIROBI_CENTER.latitude,
    z: 5000,
  },
  tilt: 60,
  heading: 0,
};

// Performance settings for 3D scene
export const SCENE_PERFORMANCE_CONFIG = {
  qualityProfile: "low", // low, medium, high - lower = faster
  atmosphereEnabled: false,
  starsEnabled: false,
  farClipping: 200000, // Reduce render distance
  memoryController: {
    maxMemory: 512, // MB - limit memory usage
  },
};

export const AIR_QUALITY_STATIONS = [
  {
    ObjectID: 1,
    station: "Central Business District",
    aqi: 85,
    pm25: 35,
    status: "Moderate",
    longitude: 36.8219,
    latitude: -1.2921,
  },
  {
    ObjectID: 2,
    station: "Westlands",
    aqi: 65,
    pm25: 22,
    status: "Good",
    longitude: 36.7073,
    latitude: -1.3044,
  },
  {
    ObjectID: 3,
    station: "Eastleigh",
    aqi: 125,
    pm25: 55,
    status: "Unhealthy for Sensitive Groups",
    longitude: 36.8862,
    latitude: -1.2715,
  },
  {
    ObjectID: 4,
    station: "Industrial Area",
    aqi: 155,
    pm25: 75,
    status: "Unhealthy",
    longitude: 36.8344,
    latitude: -1.3167,
  },
];