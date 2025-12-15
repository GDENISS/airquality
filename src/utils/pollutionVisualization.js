import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import Polyline from '@arcgis/core/geometry/Polyline';
import Graphic from '@arcgis/core/Graphic';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import * as geometryEngine from '@arcgis/core/geometry/geometryEngine';

/**
 * Creates pollution visualization by querying and following actual road geometries
 * @param {Object} view - ArcGIS SceneView instance
 * @param {Array} sensorData - Air quality sensor data
 * @returns {Promise<GraphicsLayer>} - Graphics layer with pollution visualization along actual roads
 */
export async function createPollutionRoadsLayer(view, sensorData = []) {
  const graphicsLayer = new GraphicsLayer({
    title: 'Road Pollution Visualization',
    elevationInfo: {
      mode: 'relative-to-ground',
      offset: 3, // Slightly above ground for visibility
    },
  });

  if (!view || !view.map) {
    console.warn('View not ready for road pollution visualization');
    return graphicsLayer;
  }

  try {
    // Find the roads/streets layer in the web scene
    const roadsLayer = view.map.layers.find(layer => 
      layer.title && (
        layer.title.toLowerCase().includes('road') ||
        layer.title.toLowerCase().includes('street') ||
        layer.title.toLowerCase().includes('transportation') ||
        layer.type === 'feature' // Fallback to any feature layer
      )
    );

    if (!roadsLayer) {
      console.warn('No roads layer found, using fallback visualization');
      return createFallbackRoadsLayer(sensorData);
    }

    await roadsLayer.when();

    // Query roads within Nairobi bounds for performance
    const query = roadsLayer.createQuery();
    query.where = '1=1'; // Get all roads, let filtering happen by extent
    query.geometry = {
      type: 'extent',
      xmin: 36.75, ymin: -1.35,
      xmax: 36.90, ymax: -1.23,
      spatialReference: { wkid: 4326 }
    };
    query.returnGeometry = true;
    query.outFields = ['*']; // Get all fields to check what's available
    query.maxRecordCount = 150;

    console.log('Querying roads layer...');
    const results = await roadsLayer.queryFeatures(query);
    console.log(`Found ${results.features.length} road segments from layer: ${roadsLayer.title}`);

    // Log available fields for debugging
    if (results.features.length > 0) {
      console.log('Available road attributes:', Object.keys(results.features[0].attributes));
    }

    // Create pollution visualization for each road segment
    let processedCount = 0;
    results.features.forEach(roadFeature => {
      try {
        if (!roadFeature.geometry || roadFeature.geometry.type !== 'polyline') {
          return;
        }

        const geometry = roadFeature.geometry;
        let roadLength;
        
        try {
          roadLength = geometryEngine.geodesicLength(geometry, 'meters');
        } catch (e) {
          console.warn('Could not calculate road length, using fallback');
          roadLength = 0;
        }
        
        // For long roads (>500m), split into segments for varying pollution
        if (roadLength > 500) {
          splitAndVisualizeRoad(geometry, roadFeature.attributes, sensorData, graphicsLayer);
        } else {
          // For shorter roads, calculate pollution once
          const pollution = calculateRoadPollution(geometry, sensorData);
          const { color, opacity, width } = getPollutionStyle(pollution);

          const graphic = new Graphic({
            geometry: geometry,
            symbol: {
              type: 'line-3d',
              symbolLayers: [{
                type: 'path',
                profile: 'circle',
                width: width,
                height: pollution / 8,
                material: { color: [...color, opacity * 255] },
                cap: 'round',
                join: 'round',
              }],
            },
            attributes: {
              pollution: pollution,
              roadName: roadFeature.attributes.name || roadFeature.attributes.NAME || roadFeature.attributes.STREET_NAM || 'Road',
            },
            popupTemplate: {
              title: '{roadName}',
              content: `<p><strong>Pollution:</strong> {pollution} AQI</p>`,
            },
          });

          graphicsLayer.add(graphic);
        }
        processedCount++;
      } catch (err) {
        console.warn('Error processing road feature:', err);
      }
    });

    console.log(`Successfully processed ${processedCount} road segments`);

    return graphicsLayer;

  } catch (error) {
    console.error('Error creating road pollution visualization:', error);
    console.log('Using fallback road visualization');
    return createFallbackRoadsLayer(sensorData);
  }
}

/**
 * Simple version that doesn't require roads layer - always works
 */
export async function createSimplePollutionRoadsLayer(sensorData = []) {
  console.log('Creating simple pollution visualization...');
  return createFallbackRoadsLayer(sensorData);
}

/**
 * Split long roads into segments and visualize with varying pollution
 * Optimized for performance
 */
function splitAndVisualizeRoad(roadGeometry, roadAttributes, sensorData, graphicsLayer) {
  const paths = roadGeometry.paths;
  
  paths.forEach(path => {
    // Reduce segments for performance - max 3-4 segments per road
    const numSegments = Math.min(3, Math.max(1, Math.floor(path.length / 5)));
    const pointsPerSegment = Math.floor(path.length / numSegments);
    
    for (let i = 0; i < numSegments; i++) {
      const startIdx = i * pointsPerSegment;
      const endIdx = i === numSegments - 1 ? path.length - 1 : (i + 1) * pointsPerSegment;
      
      // Simplify geometry by using only start and end points for short segments
      const segmentPath = path.length > 10 ? path.slice(startIdx, endIdx + 1) : [path[startIdx], path[endIdx]];
      
      if (segmentPath.length < 2) continue;
      
      const segmentGeometry = new Polyline({
        paths: [[...segmentPath]],
        spatialReference: roadGeometry.spatialReference
      });
      
      // Calculate pollution for this specific segment
      const pollution = calculateRoadPollution(segmentGeometry, sensorData);
      const { color, opacity, width } = getPollutionStyle(pollution);
      
      const graphic = new Graphic({
        geometry: segmentGeometry,
        symbol: {
          type: 'line-3d',
          symbolLayers: [{
            type: 'path',
            profile: 'circle',
            width: width,
            height: pollution / 8, // Reduced height for performance
            material: { color: [...color, opacity * 255] },
            cap: 'round',
            join: 'round',
          }],
        },
        attributes: {
          pollution: pollution,
          roadName: roadAttributes.name || roadAttributes.NAME || 'Road',
        },
        popupTemplate: {
          title: '{roadName}',
          content: `<p><strong>Pollution:</strong> {pollution} AQI</p>`,
        },
      });
      
      graphicsLayer.add(graphic);
    }
  });
}

// Cache for pollution calculations to avoid recalculating for nearby segments
const pollutionCache = new Map();

/**
 * Calculate pollution level for a road segment based on nearby sensors
 * Optimized with caching and simpler calculations
 */
function calculateRoadPollution(roadGeometry, sensorData) {
  if (!sensorData || sensorData.length === 0) {
    return 75;
  }

  const extent = roadGeometry.extent;
  const centerLat = Math.round((extent.ymax + extent.ymin) * 500) / 1000; // Round for cache
  const centerLng = Math.round((extent.xmax + extent.xmin) * 500) / 1000;
  
  // Check cache
  const cacheKey = `${centerLat},${centerLng}`;
  if (pollutionCache.has(cacheKey)) {
    return pollutionCache.get(cacheKey);
  }

  // Find closest 3 sensors for simpler calculation
  const closestSensors = sensorData
    .map(sensor => {
      const sensorLat = sensor.latitude || sensor.lat;
      const sensorLng = sensor.longitude || sensor.lng;
      const distance = Math.abs(centerLat - sensorLat) + Math.abs(centerLng - sensorLng);
      return { sensor, distance };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3); // Only use 3 closest sensors

  if (closestSensors[0].distance > 0.03) {
    // No sensors nearby, use area estimation
    const pollution = estimatePollutionByArea(centerLat, centerLng);
    pollutionCache.set(cacheKey, pollution);
    return pollution;
  }

  // Simple weighted average of 3 closest sensors
  let totalWeight = 0;
  let weightedPollution = 0;

  closestSensors.forEach(({ sensor, distance }) => {
    const weight = 1 / (distance + 0.001);
    totalWeight += weight;
    weightedPollution += (sensor.aqi || 75) * weight;
  });

  const pollution = Math.round(weightedPollution / totalWeight);
  pollutionCache.set(cacheKey, pollution);
  return pollution;
}

/**
 * Estimate pollution based on area characteristics when no sensors nearby
 */
function estimatePollutionByArea(lat, lng) {
  // CBD area (high pollution)
  if (lat > -1.30 && lat < -1.28 && lng > 36.80 && lng < 36.84) {
    return 90 + Math.random() * 15; // 90-105
  }
  // Industrial Area (very high pollution)
  if (lat > -1.33 && lat < -1.30 && lng > 36.82 && lng < 36.85) {
    return 120 + Math.random() * 20; // 120-140
  }
  // Eastleigh (high pollution)
  if (lat > -1.28 && lat < -1.26 && lng > 36.87 && lng < 36.90) {
    return 100 + Math.random() * 15; // 100-115
  }
  // Suburban areas (moderate)
  if (lat < -1.32 || lng < 36.75 || lng > 36.88) {
    return 55 + Math.random() * 20; // 55-75
  }
  
  // Default urban moderate
  return 70 + Math.random() * 15; // 70-85
}

/**
 * Clear pollution cache (call when sensor data updates)
 */
export function clearPollutionCache() {
  pollutionCache.clear();
}

/**
 * Get visual style based on pollution level
 * Simplified for better performance
 */
function getPollutionStyle(pollution) {
  let color, opacity, width;
  
  if (pollution < 50) {
    color = [0, 255, 0]; // Green
    opacity = 0.4;
    width = 12;
  } else if (pollution < 100) {
    color = [255, 255, 0]; // Yellow
    opacity = 0.5;
    width = 15;
  } else if (pollution < 150) {
    color = [255, 126, 0]; // Orange
    opacity = 0.6;
    width = 18;
  } else {
    color = [255, 0, 0]; // Red
    opacity = 0.7;
    width = 20;
  }

  return { color, opacity, width };
}

/**
 * Fallback visualization when roads layer is not found
 */
function createFallbackRoadsLayer(sensorData = []) {
  const graphicsLayer = new GraphicsLayer({
    title: 'Road Pollution Visualization',
    elevationInfo: {
      mode: 'relative-to-ground',
      offset: 3,
    },
  });

  console.log('Using fallback road paths');
  
  // Fallback: Major roads in Nairobi with their coordinates
  const nairobiRoads = [
    // Thika Road (High traffic - high pollution)
    {
      name: 'Thika Superhighway',
      path: [
        [36.8219, -1.2921], // CBD
        [36.8350, -1.2650],
        [36.8500, -1.2400],
        [36.8650, -1.2150],
        [36.8850, -1.1900], // Kasarani
      ],
      pollution: 85, // AQI estimate
      traffic: 'high',
    },
    // Mombasa Road (Industrial - very high pollution)
    {
      name: 'Mombasa Road',
      path: [
        [36.8219, -1.2921], // CBD
        [36.8344, -1.3167], // Industrial Area
        [36.8500, -1.3300],
        [36.8700, -1.3450],
      ],
      pollution: 120,
      traffic: 'high',
    },
    // Ngong Road (Moderate traffic)
    {
      name: 'Ngong Road',
      path: [
        [36.8219, -1.2921], // CBD
        [36.7900, -1.3000],
        [36.7600, -1.3100],
        [36.7300, -1.3200], // Ngong
      ],
      pollution: 65,
      traffic: 'medium',
    },
    // Waiyaki Way (High traffic to Westlands)
    {
      name: 'Waiyaki Way',
      path: [
        [36.8219, -1.2921], // CBD
        [36.7900, -1.2800],
        [36.7600, -1.2700],
        [36.7400, -1.2650], // Westlands
      ],
      pollution: 75,
      traffic: 'high',
    },
    // Uhuru Highway (CBD connector)
    {
      name: 'Uhuru Highway',
      path: [
        [36.8100, -1.2900],
        [36.8219, -1.2921],
        [36.8350, -1.2950],
      ],
      pollution: 90,
      traffic: 'high',
    },
    // Eastleigh Roads (Dense urban area)
    {
      name: 'Juja Road',
      path: [
        [36.8219, -1.2921],
        [36.8500, -1.2800],
        [36.8700, -1.2700],
        [36.8862, -1.2715], // Eastleigh
      ],
      pollution: 95,
      traffic: 'high',
    },
    // Jogoo Road
    {
      name: 'Jogoo Road',
      path: [
        [36.8219, -1.2921],
        [36.8400, -1.2950],
        [36.8600, -1.3000],
        [36.8800, -1.3050],
      ],
      pollution: 80,
      traffic: 'medium',
    },
    // Lang'ata Road
    {
      name: "Lang'ata Road",
      path: [
        [36.8219, -1.2921],
        [36.7900, -1.3200],
        [36.7700, -1.3400],
        [36.7500, -1.3600],
      ],
      pollution: 70,
      traffic: 'medium',
    },
  ];

  // Create graphics for each road segment
  nairobiRoads.forEach((road) => {
    const polyline = new Polyline({
      paths: [road.path],
      spatialReference: { wkid: 4326 },
    });

    // Determine color based on pollution level
    let color;
    let opacity = 0.7;
    
    if (road.pollution < 50) {
      color = [0, 255, 0]; // Green - Good
    } else if (road.pollution < 100) {
      color = [255, 255, 0]; // Yellow - Moderate
    } else if (road.pollution < 150) {
      color = [255, 126, 0]; // Orange - Unhealthy for Sensitive
    } else {
      color = [255, 0, 0]; // Red - Unhealthy
    }

    // Create a thick line with 3D effect
    const graphic = new Graphic({
      geometry: polyline,
      symbol: {
        type: 'line-3d',
        symbolLayers: [
          {
            type: 'path',
            profile: 'circle',
            width: road.traffic === 'high' ? 50 : 30, // Width in meters
            height: road.pollution / 3, // Height based on pollution
            material: {
              color: [...color, opacity * 255], // RGBA
            },
            cap: 'round',
            join: 'round',
          },
        ],
      },
      attributes: {
        name: road.name,
        pollution: road.pollution,
        traffic: road.traffic,
      },
      popupTemplate: {
        title: '{name}',
        content: `
          <div class="p-2">
            <p class="text-sm mb-2"><strong>Pollution Level:</strong> {pollution} AQI</p>
            <p class="text-sm mb-2"><strong>Traffic:</strong> {traffic}</p>
            <p class="text-xs text-gray-600">Visualization shows pollution concentration along this route</p>
          </div>
        `,
      },
    });

    graphicsLayer.add(graphic);
  });

  return graphicsLayer;
}

/**
 * Creates pollution markers for very high pollution areas only
 * Simplified for performance
 * @param {Array} sensorData - Air quality sensor data
 * @returns {GraphicsLayer} - Graphics layer with pollution markers
 */
export function createPollutionPlumesLayer(sensorData = []) {
  const graphicsLayer = new GraphicsLayer({
    title: 'Pollution Hotspots',
    opacity: 0.7,
  });

  // Only show markers for very high pollution (>120 AQI) for performance
  const highPollutionSensors = sensorData.filter((sensor) => sensor.aqi > 120);

  highPollutionSensors.forEach((sensor) => {
    // Create a cone/plume shape rising from the sensor
    const point = {
      type: 'point',
      longitude: sensor.longitude || sensor.lng,
      latitude: sensor.latitude || sensor.lat,
      z: 0,
    };

    // Determine plume color and size based on AQI
    let color;
    let size = sensor.aqi * 3; // Scale plume size with AQI
    
    if (sensor.aqi < 150) {
      color = [255, 126, 0, 180]; 
    } else if (sensor.aqi < 200) {
      color = [255, 0, 0, 180]; 
    } else {
      color = [143, 63, 151, 180]; 
    }

    const graphic = new Graphic({
      geometry: point,
      symbol: {
        type: 'point-3d',
        symbolLayers: [
          {
            type: 'object',
            resource: { primitive: 'cone' },
            width: size,
            height: size * 2,
            material: { color },
            anchor: 'bottom',
          },
        ],
      },
      attributes: {
        name: sensor.name,
        aqi: sensor.aqi,
      },
    });

    graphicsLayer.add(graphic);
  });

  return graphicsLayer;
}

/**
 * Creates simplified heat zones for major pollution areas
 * Reduced complexity for better performance
 */
export function createPollutionHeatLayer() {
  // Define only major pollution hotspots for performance
  const pollutionHotspots = [
    // Industrial Area
    { lat: -1.3167, lng: 36.8344, radius: 1800, aqi: 155 },
    // CBD
    { lat: -1.2921, lng: 36.8219, radius: 1200, aqi: 95 },
    // Eastleigh
    { lat: -1.2715, lng: 36.8862, radius: 1500, aqi: 125 },
  ];

  const features = pollutionHotspots.map((hotspot, index) => {
    // Create a circle geometry around each hotspot
    const circle = {
      type: 'polygon',
      rings: createCircleRing(hotspot.lng, hotspot.lat, hotspot.radius),
    };

    return {
      geometry: circle,
      attributes: {
        ObjectID: index + 1,
        aqi: hotspot.aqi,
        radius: hotspot.radius,
      },
    };
  });

  return new FeatureLayer({
    title: 'Pollution Heat Zones',
    source: features,
    objectIdField: 'ObjectID',
    geometryType: 'polygon',
    fields: [
      { name: 'ObjectID', type: 'oid' },
      { name: 'aqi', type: 'integer' },
      { name: 'radius', type: 'double' },
    ],
    renderer: {
      type: 'simple',
      symbol: {
        type: 'polygon-3d',
        symbolLayers: [
          {
            type: 'extrude',
            size: 100, // Extrude height
            material: { color: [255, 255, 255, 0.1] },
          },
        ],
      },
      visualVariables: [
        {
          type: 'color',
          field: 'aqi',
          stops: [
            { value: 50, color: [0, 255, 0, 100] },
            { value: 100, color: [255, 255, 0, 120] },
            { value: 150, color: [255, 126, 0, 150] },
            { value: 200, color: [255, 0, 0, 180] },
          ],
        },
      ],
    },
    opacity: 0.5,
    elevationInfo: {
      mode: 'on-the-ground',
    },
  });
}

// Helper function to create a circle ring for polygon
function createCircleRing(centerLng, centerLat, radiusInMeters) {
  const points = 64; // Number of points to make the circle
  const ring = [];
  
  const earthRadius = 6378137; // Earth's radius in meters
  const lat = (centerLat * Math.PI) / 180;
  const lng = (centerLng * Math.PI) / 180;
  const d = radiusInMeters / earthRadius;

  for (let i = 0; i <= points; i++) {
    const bearing = (i * 360) / points;
    const bearingRad = (bearing * Math.PI) / 180;

    const lat2 = Math.asin(
      Math.sin(lat) * Math.cos(d) + Math.cos(lat) * Math.sin(d) * Math.cos(bearingRad)
    );

    const lng2 =
      lng +
      Math.atan2(
        Math.sin(bearingRad) * Math.sin(d) * Math.cos(lat),
        Math.cos(d) - Math.sin(lat) * Math.sin(lat2)
      );

    ring.push([(lng2 * 180) / Math.PI, (lat2 * 180) / Math.PI]);
  }

  return [ring];
}
