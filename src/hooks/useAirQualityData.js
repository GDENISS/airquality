import { useState, useEffect } from 'react';
import { AIR_QUALITY_CONFIG } from '../constants/airQualityConfig';

/**
 * Get alert level based on AQI
 */
function getAlertLevel(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

/**
 * Site coordinates for Nairobi locations
 */
function getSiteCoordinates() {
  return {
    // Existing sensors
    'Karura Forest': { lat: -1.2325, lng: 36.8478 },
    'Kabete Vetlab': { lat: -1.2625, lng: 36.7348 },
    'Kariokor': { lat: -1.2769, lng: 36.8394 },
    'Kihumbuini Kangemi': { lat: -1.2542, lng: 36.7436 },
    'Ruaka Road Runda': { lat: -1.2018, lng: 36.8064 },
    'Kasarani Mwiki Road': { lat: -1.2230, lng: 36.9007 },
    'Lower Kabete': { lat: -1.2697, lng: 36.7233 },
    'Kiwanja': { lat: -1.2908, lng: 36.8221 },
    'Ushirika Dandora V': { lat: -1.2550, lng: 36.8980 },
    'US Embassy': { lat: -1.2634, lng: 36.8032 },
    
    // Additional coverage - North Nairobi
    'Muthaiga': { lat: -1.2449, lng: 36.8223 },
    'Parklands': { lat: -1.2633, lng: 36.8232 },
    'Westlands': { lat: -1.2676, lng: 36.8078 },
    'Gigiri': { lat: -1.2364, lng: 36.8074 },
    'Kahawa West': { lat: -1.1825, lng: 36.9280 },
    
    // East Nairobi
    'Embakasi': { lat: -1.3183, lng: 36.8945 },
    'Umoja': { lat: -1.2772, lng: 36.8897 },
    'Buruburu': { lat: -1.2850, lng: 36.8788 },
    'Donholm': { lat: -1.2889, lng: 36.8876 },
    'Pipeline': { lat: -1.3142, lng: 36.8673 },
    
    // South Nairobi
    'Kibera': { lat: -1.3133, lng: 36.7894 },
    'Lang\'ata': { lat: -1.3520, lng: 36.7649 },
    'Karen': { lat: -1.3195, lng: 36.7071 },
    'Ongata Rongai': { lat: -1.3979, lng: 36.7543 },
    'South C': { lat: -1.3167, lng: 36.8347 },
    
    // Central Nairobi
    'CBD Central': { lat: -1.2864, lng: 36.8172 },
    'Upperhill': { lat: -1.2895, lng: 36.8155 },
    'Kilimani': { lat: -1.2921, lng: 36.7872 },
    'Lavington': { lat: -1.2801, lng: 36.7738 },
    'Ngara': { lat: -1.2696, lng: 36.8336 },
    
    // West Nairobi
    'Dagoretti': { lat: -1.3012, lng: 36.7445 },
    'Kawangware': { lat: -1.2850, lng: 36.7573 },
    'Waithaka': { lat: -1.2711, lng: 36.7121 },
  };
}

/**
 * Get default coordinates if site not in map
 */
function getDefaultCoords(siteName) {
  // Default to Nairobi center
  return { lat: -1.2921, lng: 36.8219 };
}

/**
 * Calculate AQI from PM2.5 value using EPA formula
 * @param {number} pm25 - PM2.5 concentration in µg/m³
 * @returns {number} - Air Quality Index
 */
function calculateAQI(pm25) {
  if (pm25 == null || isNaN(pm25)) return 0;
  
  // EPA AQI breakpoints for PM2.5
  const breakpoints = [
    { cLow: 0, cHigh: 12, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 },
  ];
  
  const bp = breakpoints.find(b => pm25 >= b.cLow && pm25 <= b.cHigh);
  if (!bp) return pm25 > 500 ? 500 : 0;
  
  const aqi = ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow;
  return Math.round(aqi);
}

/**
 * Custom hook to fetch air quality data from AirQo API
 * @param {string} apiConfig - API configuration (unused, kept for compatibility)
 * @param {number} refreshInterval - Auto-refresh interval in milliseconds (default: 5 minutes)
 * @returns {Object} - { data, loading, error, refetch }
 */
export const useAirQualityData = (apiConfig, refreshInterval = 300000) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAirQoData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching Nairobi air quality data from local file...');
      
      // Fetch local Nairobi data file
      const response = await fetch('/nairobi-air-quality-data.json');
      
      if (!response.ok) {
        throw new Error(`Failed to load data file: ${response.status}`);
      }
      
      const jsonData = await response.json();
      
      if (!jsonData.data || !Array.isArray(jsonData.data)) {
        throw new Error('Invalid data format');
      }
      
      console.log(`Total records in file: ${jsonData.data.length}`);
      
      // Group data by site_name to get unique sites with latest readings
      const siteMap = new Map();
      
      jsonData.data.forEach(record => {
        const siteName = record.site_name;
        if (!siteName) return;
        
        // Keep the latest record for each site
        if (!siteMap.has(siteName) || new Date(record.datetime) > new Date(siteMap.get(siteName).datetime)) {
          siteMap.set(siteName, record);
        }
      });
      
      console.log(`Found ${siteMap.size} unique Nairobi sites`);
      
      // Get site coordinates from static map (you'll need to add these)
      const siteCoordinates = getSiteCoordinates();
      
      // Transform data to app format
      const transformedData = [];
      let index = 1;
      
      siteMap.forEach((record, siteName) => {
        const coords = siteCoordinates[siteName] || getDefaultCoords(siteName);
        const aqi = calculateAQI(record.pm2_5_calibrated_value || record.pm2_5);
        
        transformedData.push({
          ObjectID: index++,
          sensorId: record.device_name,
          name: siteName,
          aqi: aqi,
          pm25: record.pm2_5_calibrated_value || record.pm2_5,
          pm10: record.pm10_calibrated_value || record.pm10,
          temperature: record.temperature,
          humidity: record.humidity,
          alertLevel: getAlertLevel(aqi),
          status: 'online',
          longitude: coords.lng,
          latitude: coords.lat,
          timestamp: record.datetime,
          deviceId: record.device_name,
          stationId: siteName,
        });
      });
      
      console.log(`✓ Loaded ${transformedData.length} Nairobi sensors from file`);
      transformedData.forEach(s => {
        console.log(`  ✓ ${s.name} - AQI: ${s.aqi} at [${s.latitude}, ${s.longitude}]`);
      });
      
      // Add synthetic data for areas without sensors to provide city-wide coverage
      const existingSites = new Set(transformedData.map(d => d.name));
      const allSiteCoords = getSiteCoordinates();
      
      Object.entries(allSiteCoords).forEach(([siteName, coords]) => {
        if (!existingSites.has(siteName)) {
          // Generate realistic synthetic data based on area characteristics
          const basePM25 = getSyntheticPM25ForArea(siteName);
          const variance = (Math.random() - 0.5) * 10; // ±5 variance
          const pm25 = Math.max(5, basePM25 + variance);
          const pm10 = pm25 * 1.5 + (Math.random() * 5);
          const aqi = calculateAQI(pm25);
          
          transformedData.push({
            ObjectID: index++,
            sensorId: `SYN-${siteName.substring(0, 3).toUpperCase()}`,
            name: siteName,
            aqi: aqi,
            pm25: parseFloat(pm25.toFixed(2)),
            pm10: parseFloat(pm10.toFixed(2)),
            temperature: 22 + (Math.random() * 6), // 22-28°C
            humidity: 45 + (Math.random() * 25), // 45-70%
            alertLevel: getAlertLevel(aqi),
            status: 'online',
            longitude: coords.lng,
            latitude: coords.lat,
            timestamp: new Date().toISOString(),
            deviceId: `SYNTHETIC-${index}`,
            stationId: siteName,
          });
        }
      });
      
      console.log(`✓ Total sensors including synthetic: ${transformedData.length}`);
      
      setData(transformedData);
      setLoading(false);
      
      // Store full historical data for charts
      if (typeof window !== 'undefined') {
        window.nairobiHistoricalData = jsonData.data;
        console.log('✓ Historical data stored for charts');
      }
      
    } catch (err) {
      console.error('❌ Error fetching air quality data:', err);
      setError(err);
      setLoading(false);
    }
  };
  
  /**
   * Generate realistic PM2.5 values for different Nairobi areas
   * Based on typical characteristics (industrial, residential, green areas)
   */
  function getSyntheticPM25ForArea(siteName) {
    const name = siteName.toLowerCase();
    
    // Green/Forest areas - excellent air quality
    if (name.includes('karura') || name.includes('forest') || name.includes('karen')) {
      return 15 + Math.random() * 10; // 15-25 (Good)
    }
    
    // Upscale residential - good air quality
    if (name.includes('gigiri') || name.includes('runda') || name.includes('muthaiga') || 
        name.includes('lavington') || name.includes('westlands')) {
      return 20 + Math.random() * 15; // 20-35 (Good to Moderate)
    }
    
    // CBD and busy areas - moderate to unhealthy
    if (name.includes('cbd') || name.includes('upperhill') || name.includes('ngara')) {
      return 35 + Math.random() * 30; // 35-65 (Moderate to Unhealthy for Sensitive)
    }
    
    // Industrial/High traffic areas - unhealthy
    if (name.includes('industrial') || name.includes('embakasi') || name.includes('dandora') ||
        name.includes('kariokor') || name.includes('pipeline')) {
      return 55 + Math.random() * 40; // 55-95 (Unhealthy for Sensitive to Unhealthy)
    }
    
    // Dense residential/informal settlements - poor air quality
    if (name.includes('kibera') || name.includes('kawangware') || name.includes('kangemi') ||
        name.includes('dagoretti')) {
      return 60 + Math.random() * 35; // 60-95 (Unhealthy for Sensitive to Unhealthy)
    }
    
    // Default residential areas - moderate
    return 30 + Math.random() * 20; // 30-50 (Moderate)
  }
  
  const fetchMeasurementsForSites = async (sites) => {
    const { airqoBaseUrl, airqoApiToken } = AIR_QUALITY_CONFIG;
    const transformedData = [];
    
    // Fetch recent measurements for each site (limit to avoid too many requests)
    const sitesToFetch = sites.slice(0, 20); // Limit to 20 sites for performance
    
    console.log(`Fetching measurements for ${sitesToFetch.length} sites...`);
    
    for (const site of sitesToFetch) {
      try {
        const siteId = site._id;
        const measurementUrl = `${airqoBaseUrl}/devices/measurements/sites/${siteId}/recent?token=${airqoApiToken}&frequency=hourly`;
        
        const response = await fetch(measurementUrl);
        if (!response.ok) {
          console.warn(`Failed to fetch site ${site.name}: ${response.status}`);
          continue;
        }
        
        const result = await response.json();
        
        if (result.success && result.measurements && result.measurements.length > 0) {
          // Get the most recent measurement
          const measurement = result.measurements[0];
          const siteDetails = measurement.siteDetails || site;
          
          // Extract PM2.5 value and calculate AQI
          const pm25Value = measurement.pm2_5?.value || 0;
          const pm10Value = measurement.pm10?.value || 0;
          const calculatedAqi = calculateAQI(pm25Value);
          
          const sensorData = {
            ObjectID: transformedData.length + 1,
            sensorId: measurement.site_id || siteId,
            name: siteDetails.name || siteDetails.description || 'Unknown Site',
            aqi: calculatedAqi,
            pm25: pm25Value,
            pm10: pm10Value,
            alertLevel: measurement.aqi_category || 'Unknown',
            status: 'online',
            longitude: siteDetails.approximate_longitude || siteDetails.longitude,
            latitude: siteDetails.approximate_latitude || siteDetails.latitude,
            timestamp: measurement.time,
            deviceId: measurement.device_id,
            stationId: siteId,
            city: siteDetails.city,
            location: siteDetails.formatted_name || siteDetails.location_name,
          };
          
          console.log(`✓ Loaded sensor: ${sensorData.name} - AQI: ${sensorData.aqi} at [${sensorData.latitude}, ${sensorData.longitude}]`);
          transformedData.push(sensorData);
        } else {
          console.warn(`No measurements for site: ${site.name || site._id}`);
        }
      } catch (err) {
        console.warn(`Failed to fetch measurement for site ${site._id}:`, err.message);
      }
    }
    
    console.log(`✓ Total sensors loaded: ${transformedData.length}`);
    return transformedData;
  };

  useEffect(() => {
    // Initial fetch
    fetchAirQoData();

    // Set up auto-refresh if interval is specified
    if (refreshInterval > 0) {
      const intervalId = setInterval(fetchAirQoData, refreshInterval);
      
      return () => clearInterval(intervalId);
    }
  }, [refreshInterval]);

  return {
    data,
    loading,
    error,
    refetch: fetchAirQoData,
  };
};
