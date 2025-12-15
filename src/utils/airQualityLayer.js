import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import Point from '@arcgis/core/geometry/Point';
import PictureMarkerSymbol from '@arcgis/core/symbols/PictureMarkerSymbol';
import { AIR_QUALITY_STATIONS } from '../constants/mapConstants';

/**
 * Get face icon path based on AQI level
 * @param {number} aqi - Air Quality Index value
 * @returns {string} - Path to SVG face icon
 */
function getFaceIcon(aqi) {
  if (aqi <= 50) return '/face-happy.svg';
  else if (aqi <= 100) return '/face-neutral.svg';
  else if (aqi <= 150) return '/face-sad.svg';
  else if (aqi <= 200) return '/face-angry.svg';
  else return '/face-very-angry.svg';
}

/**
 * Get size based on AQI level (worse air = bigger icon)
 * @param {number} aqi - Air Quality Index value
 * @returns {number} - Icon size in pixels
 */
function getIconSize(aqi) {
  if (aqi <= 50) return 40;
  else if (aqi <= 100) return 45;
  else if (aqi <= 150) return 50;
  else if (aqi <= 200) return 55;
  else return 60;
}

/**
 * Creates a 3D Air Quality FeatureLayer from live sensor data
 * @param {Array} sensorData - Array of sensor objects from Flask API
 * @returns {FeatureLayer} - ArcGIS FeatureLayer with 3D visualization
 */
export function createAirQualityLayer(sensorData = null) {
  // Use live data if provided, otherwise fall back to static constants
  const dataSource = sensorData && sensorData.length > 0 ? sensorData : AIR_QUALITY_STATIONS;
  
  console.log(`Creating air quality layer with ${dataSource.length} sensors:`, dataSource);
  
  const features = dataSource.map((station) => {
    const feature = {
      geometry: new Point({
        longitude: station.longitude || station.lng,
        latitude: station.latitude || station.lat,
        z: 0,
      }),
      attributes: {
        ObjectID: station.ObjectID,
        sensorId: station.sensorId || station.station,
        name: station.name || station.station,
        aqi: station.aqi || 0,
        pm25: station.pm25 || 0,
        pm10: station.pm10 || 0,
        alertLevel: station.alertLevel || station.status,
        status: station.status,
        timestamp: station.timestamp || new Date().toISOString(),
        deviceId: station.deviceId || '',
      },
    };
    console.log(`  - Feature: ${feature.attributes.name} at [${station.latitude}, ${station.longitude}] AQI: ${station.aqi}`);
    return feature;
  });
  
  console.log(`✓ Created ${features.length} feature graphics for layer`);

  const layer = new FeatureLayer({
    title: 'Air Quality Sensors - Live Data',
    geometryType: 'point',
    source: features,
    objectIdField: 'ObjectID',
    visible: true,  // Ensure layer is visible
    opacity: 1,     // Full opacity
    fields: [
      { name: 'ObjectID', type: 'oid' },
      { name: 'sensorId', type: 'string' },
      { name: 'name', type: 'string' },
      { name: 'aqi', type: 'integer' },
      { name: 'pm25', type: 'double' },
      { name: 'pm10', type: 'double' },
      { name: 'alertLevel', type: 'string' },
      { name: 'status', type: 'string' },
      { name: 'timestamp', type: 'string' },
      { name: 'deviceId', type: 'string' },
    ],
    renderer: {
      type: 'unique-value',
      field: 'aqi',
      valueExpression: `
        var aqi = $feature.aqi;
        if (aqi <= 50) return 'happy';
        else if (aqi <= 100) return 'neutral';
        else if (aqi <= 150) return 'sad';
        else if (aqi <= 200) return 'angry';
        else return 'very-angry';
      `,
      uniqueValueInfos: [
        {
          value: 'happy',
          symbol: {
            type: 'picture-marker',
            url: '/face-happy.svg',
            width: '40px',
            height: '40px'
          }
        },
        {
          value: 'neutral',
          symbol: {
            type: 'picture-marker',
            url: '/face-neutral.svg',
            width: '45px',
            height: '45px'
          }
        },
        {
          value: 'sad',
          symbol: {
            type: 'picture-marker',
            url: '/face-sad.svg',
            width: '50px',
            height: '50px'
          }
        },
        {
          value: 'angry',
          symbol: {
            type: 'picture-marker',
            url: '/face-angry.svg',
            width: '55px',
            height: '55px'
          }
        },
        {
          value: 'very-angry',
          symbol: {
            type: 'picture-marker',
            url: '/face-very-angry.svg',
            width: '60px',
            height: '60px'
          }
        }
      ]
    },
    popupTemplate: {
      title: '{name}',
      content: [
        {
          type: 'fields',
          fieldInfos: [
            { fieldName: 'sensorId', label: 'Sensor ID' },
            { fieldName: 'aqi', label: 'Air Quality Index' },
            { fieldName: 'pm25', label: 'PM2.5 (μg/m³)' },
            { fieldName: 'pm10', label: 'PM10 (μg/m³)' },
            { fieldName: 'alertLevel', label: 'Alert Level' },
            { fieldName: 'status', label: 'Status' },
            { fieldName: 'timestamp', label: 'Last Updated' },
          ],
        },
      ],
    },
    elevationInfo: {
      mode: 'relative-to-ground',
      offset: 200,  // 200m above ground
    },
    featureReduction: {
      type: 'selection',
    },
  });
  
  console.log('✓ Air quality layer created with', features.length, 'sensors');
  console.log('Layer visibility:', layer.visible, '| Opacity:', layer.opacity);
  
  return layer;
}

/**
 * Updates an existing FeatureLayer with new sensor data
 * @param {FeatureLayer} layer - The existing FeatureLayer to update
 * @param {Array} sensorData - New sensor data from Flask API
 */
export async function updateAirQualityLayer(layer, sensorData) {
  if (!layer || !sensorData || sensorData.length === 0) {
    console.warn('Cannot update layer: invalid layer or data');
    return;
  }

  try {
    // Create new features from updated data
    const features = sensorData.map((station) => ({
      geometry: new Point({
        longitude: station.longitude || station.lng,
        latitude: station.latitude || station.lat,
        z: 0,
      }),
      attributes: {
        ObjectID: station.ObjectID,
        sensorId: station.sensorId || station.station,
        name: station.name || station.station,
        aqi: station.aqi || 0,
        pm25: station.pm25 || 0,
        pm10: station.pm10 || 0,
        alertLevel: station.alertLevel || station.status,
        status: station.status,
        timestamp: station.timestamp || new Date().toISOString(),
        deviceId: station.deviceId || '',
      },
    }));

    // Query all existing features
    const query = layer.createQuery();
    query.where = '1=1';
    const result = await layer.queryFeatures(query);

    // Delete all existing features
    if (result.features.length > 0) {
      await layer.applyEdits({
        deleteFeatures: result.features,
      });
    }

    // Add new features
    await layer.applyEdits({
      addFeatures: features,
    });

    console.log(`Updated ${features.length} air quality sensors`);
  } catch (error) {
    console.error('Error updating air quality layer:', error);
  }
}
