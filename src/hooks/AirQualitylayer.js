import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import Graphic from '@arcgis/core/Graphic';
import Point from '@arcgis/core/geometry/Point';

// AQI color mapping based on air quality levels
const AQI_COLORS = {
  'Good': [0, 228, 0, 0.8],           // Green
  'Moderate': [255, 255, 0, 0.8],     // Yellow
  'Unhealthy for Sensitive Groups': [255, 126, 0, 0.8], // Orange
  'Unhealthy': [255, 0, 0, 0.8],      // Red
  'Very Unhealthy': [143, 63, 151, 0.8], // Purple
  'Hazardous': [126, 0, 35, 0.8]      // Maroon
};

// Get AQI level from value
function getAQILevel(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

// Convert Flask API data to ArcGIS graphics
export function createAirQualityGraphics(apiData) {
  return apiData.map(sensor => {
    const aqiLevel = getAQILevel(sensor.aqi);
    const color = AQI_COLORS[aqiLevel];
    
    const point = new Point({
      longitude: sensor.lng,
      latitude: sensor.lat,
      z: 0 // Ground level
    });

    return new Graphic({
      geometry: point,
      attributes: {
        ObjectID: sensor.id,
        name: sensor.name,
        aqi: sensor.aqi,
        pm25: sensor.pm25,
        pm10: sensor.pm10,
        alertLevel: sensor.alertLevel,
        status: sensor.status,
        isOnline: sensor.isOnline,
        timeStamp: sensor.timeStamp,
        deviceId: sensor.deviceId,
        sensorId: sensor.sensorId
      }
    });
  });
}

// Create the air quality feature layer with 3D visualization
export function createAirQualityLayer(apiData) {
  const graphics = createAirQualityGraphics(apiData);

  // Define the renderer for 3D visualization
  const renderer = {
    type: 'simple',
    symbol: {
      type: 'point-3d',
      symbolLayers: [
        {
          type: 'object',
          resource: { primitive: 'cylinder' },
          material: { color: [255, 255, 255] }, // Will be overridden by visual variables
          height: 100, // Will scale based on AQI
          width: 50
        }
      ]
    },
    visualVariables: [
      {
        type: 'size',
        field: 'aqi',
        axis: 'height',
        stops: [
          { value: 0, size: 50 },
          { value: 50, size: 100 },
          { value: 100, size: 200 },
          { value: 150, size: 300 },
          { value: 200, size: 400 },
          { value: 300, size: 600 }
        ]
      },
      {
        type: 'color',
        field: 'aqi',
        stops: [
          { value: 0, color: [0, 228, 0, 0.8] },      // Good
          { value: 50, color: [255, 255, 0, 0.8] },   // Moderate
          { value: 100, color: [255, 126, 0, 0.8] },  // Unhealthy for Sensitive
          { value: 150, color: [255, 0, 0, 0.8] },    // Unhealthy
          { value: 200, color: [143, 63, 151, 0.8] }, // Very Unhealthy
          { value: 300, color: [126, 0, 35, 0.8] }    // Hazardous
        ]
      }
    ]
  };

  // Create popup template
  const popupTemplate = {
    title: '{name}',
    content: [
      {
        type: 'fields',
        fieldInfos: [
          {
            fieldName: 'aqi',
            label: 'Air Quality Index',
            format: { digitSeparator: true, places: 0 }
          },
          {
            fieldName: 'alertLevel',
            label: 'Alert Level'
          },
          {
            fieldName: 'pm25',
            label: 'PM2.5 (μg/m³)',
            format: { digitSeparator: true, places: 2 }
          },
          {
            fieldName: 'pm10',
            label: 'PM10 (μg/m³)',
            format: { digitSeparator: true, places: 2 }
          },
          {
            fieldName: 'status',
            label: 'Status'
          },
          {
            fieldName: 'timeStamp',
            label: 'Last Updated',
            format: { dateFormat: 'short-date-short-time' }
          }
        ]
      }
    ]
  };

  // Create fields definition
  const fields = [
    { name: 'ObjectID', alias: 'ObjectID', type: 'oid' },
    { name: 'name', alias: 'Sensor Name', type: 'string' },
    { name: 'aqi', alias: 'AQI', type: 'integer' },
    { name: 'pm25', alias: 'PM2.5', type: 'double' },
    { name: 'pm10', alias: 'PM10', type: 'double' },
    { name: 'alertLevel', alias: 'Alert Level', type: 'string' },
    { name: 'status', alias: 'Status', type: 'string' },
    { name: 'isOnline', alias: 'Online', type: 'string' },
    { name: 'timeStamp', alias: 'Timestamp', type: 'date' },
    { name: 'deviceId', alias: 'Device ID', type: 'string' },
    { name: 'sensorId', alias: 'Sensor ID', type: 'string' }
  ];

  // Create feature layer
  const layer = new FeatureLayer({
    source: graphics,
    objectIdField: 'ObjectID',
    fields: fields,
    renderer: renderer,
    popupTemplate: popupTemplate,
    title: 'Air Quality Sensors',
    elevationInfo: {
      mode: 'on-the-ground'
    }
  });

  return layer;
}