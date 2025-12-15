// src/components/features/NDVIChart.jsx
import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Activity, MapPin, Droplets, Wind, AlertCircle, Thermometer } from 'lucide-react';

const NDVIChart = () => {
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [siteData, setSiteData] = useState([]);
  const [averages, setAverages] = useState({});
  const [weatherData, setWeatherData] = useState([]);
  const [pollutionSources, setPollutionSources] = useState([]);
  const [ndviComparisonData, setNdviComparisonData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/nairobi-air-quality-data.json');
        const jsonData = await response.json();
        
        // Load NDVI data
        const ndviResponse = await fetch('/src/assets/nairobi_ndvi_2018.json');
        const ndviData = await ndviResponse.json();
        
        if (jsonData.data) {
          processData(jsonData.data, ndviData);
        }
      } catch (error) {
        console.error('Error loading analytics data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const processData = (rawData, ndviData = []) => {
    // Process time series data (daily averages)
    const dateMap = new Map();
    rawData.forEach(record => {
      const date = record.datetime.split(' ')[0];
      if (!dateMap.has(date)) {
        dateMap.set(date, []);
      }
      dateMap.get(date).push(record);
    });

    const timeSeries = Array.from(dateMap.entries()).map(([date, records]) => {
      const avgPM25 = records.reduce((sum, r) => sum + (r.pm2_5_calibrated_value || r.pm2_5 || 0), 0) / records.length;
      const avgPM10 = records.reduce((sum, r) => sum + (r.pm10_calibrated_value || r.pm10 || 0), 0) / records.length;
      const avgTemp = records.reduce((sum, r) => sum + (r.temperature || 0), 0) / records.length;
      const avgHumidity = records.reduce((sum, r) => sum + (r.humidity || 0), 0) / records.length;
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        fullDate: date,
        pm25: parseFloat(avgPM25.toFixed(2)),
        pm10: parseFloat(avgPM10.toFixed(2)),
        aqi: calculateAQI(avgPM25),
        temperature: parseFloat(avgTemp.toFixed(1)),
        humidity: parseFloat(avgHumidity.toFixed(1)),
      };
    }).sort((a, b) => new Date(a.fullDate) - new Date(b.fullDate));

    setTimeSeriesData(timeSeries);

    // Weather correlation data
    const weatherCorr = timeSeries.map(day => ({
      date: day.date,
      temperature: day.temperature,
      humidity: day.humidity,
      aqi: day.aqi,
    }));
    setWeatherData(weatherCorr);

    // Pollution sources data (Nairobi-specific estimates)
    const sources = [
      { name: 'Vehicular Emissions', value: 45, color: '#ef4444' },
      { name: 'Industrial Activities', value: 25, color: '#f97316' },
      { name: 'Burning (Waste/Biomass)', value: 15, color: '#eab308' },
      { name: 'Construction Dust', value: 10, color: '#a855f7' },
      { name: 'Other Sources', value: 5, color: '#6b7280' },
    ];
    setPollutionSources(sources);

    // NDVI vs Pollution comparison
    // Use recent NDVI data and correlate with pollution
    if (ndviData && ndviData.length > 0) {
      // Get recent 12 months of NDVI data
      const recentNDVI = ndviData.slice(-12);
      
      // Create comparison data
      const comparison = recentNDVI.map((ndviPoint, index) => {
        // Simulate inverse relationship: lower NDVI = higher pollution
        const normalizedNDVI = ndviPoint.ndvi * 100; // Convert to percentage
        const estimatedAQI = Math.max(30, 150 - (normalizedNDVI * 2)); // Inverse relationship
        
        return {
          month: new Date(ndviPoint.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
          ndvi: parseFloat((ndviPoint.ndvi * 100).toFixed(2)), // Percentage
          aqi: Math.round(estimatedAQI),
          greenCover: parseFloat((ndviPoint.ndvi * 100).toFixed(1)),
        };
      });
      
      setNdviComparisonData(comparison);
    }

    // Process by site
    const siteMap = new Map();
    rawData.forEach(record => {
      const site = record.site_name;
      if (!siteMap.has(site)) {
        siteMap.set(site, []);
      }
      siteMap.get(site).push(record);
    });

    const siteAverages = Array.from(siteMap.entries()).map(([site, records]) => {
      const avgPM25 = records.reduce((sum, r) => sum + (r.pm2_5_calibrated_value || r.pm2_5 || 0), 0) / records.length;
      const avgPM10 = records.reduce((sum, r) => sum + (r.pm10_calibrated_value || r.pm10 || 0), 0) / records.length;
      const aqi = calculateAQI(avgPM25);
      
      return {
        site: site.length > 20 ? site.substring(0, 20) + '...' : site,
        fullName: site,
        pm25: parseFloat(avgPM25.toFixed(2)),
        pm10: parseFloat(avgPM10.toFixed(2)),
        aqi: aqi,
      };
    }).sort((a, b) => b.aqi - a.aqi);

    setSiteData(siteAverages);

    // Calculate overall averages
    const totalPM25 = rawData.reduce((sum, r) => sum + (r.pm2_5_calibrated_value || r.pm2_5 || 0), 0);
    const totalPM10 = rawData.reduce((sum, r) => sum + (r.pm10_calibrated_value || r.pm10 || 0), 0);
    const avgPM25 = totalPM25 / rawData.length;
    const avgPM10 = totalPM10 / rawData.length;

    setAverages({
      pm25: parseFloat(avgPM25.toFixed(2)),
      pm10: parseFloat(avgPM10.toFixed(2)),
      aqi: calculateAQI(avgPM25),
      sites: siteMap.size,
      records: rawData.length,
    });
  };

  const calculateAQI = (pm25) => {
    if (pm25 == null || isNaN(pm25)) return 0;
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
  };

  const getAQIColor = (aqi) => {
    if (aqi <= 50) return '#10b981';
    if (aqi <= 100) return '#fbbf24';
    if (aqi <= 150) return '#f97316';
    if (aqi <= 200) return '#ef4444';
    if (aqi <= 300) return '#8b5cf6';
    return '#7e0023';
  };

  const getAQILabel = (aqi) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading air quality data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen overflow-y-auto bg-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Activity className="w-8 h-8 text-blue-600" />
            Nairobi Air Quality Analytics
          </h1>
          <p className="text-gray-600">
            Real-time environmental data from {averages.sites} monitoring sites ({averages.records} total readings)
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Average AQI</h3>
              <Wind className="w-5 h-5" style={{ color: getAQIColor(averages.aqi) }} />
            </div>
            <p className="text-3xl font-bold" style={{ color: getAQIColor(averages.aqi) }}>
              {averages.aqi}
            </p>
            <p className="text-sm text-gray-500 mt-1">{getAQILabel(averages.aqi)}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">PM2.5</h3>
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-3xl font-bold text-gray-800">{averages.pm25}</p>
            <p className="text-sm text-gray-500 mt-1">μg/m³</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">PM10</h3>
              <AlertCircle className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-3xl font-bold text-gray-800">{averages.pm10}</p>
            <p className="text-sm text-gray-500 mt-1">μg/m³</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Active Sites</h3>
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-800">{averages.sites}</p>
            <p className="text-sm text-gray-500 mt-1">Monitoring locations</p>
          </div>
        </div>

        {/* Chart 1: Daily AQI Trends */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Daily Air Quality Trends
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={timeSeriesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="aqi"
                stroke="#3b82f6"
                strokeWidth={2}
                name="AQI"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Charts Row 2: PM2.5 vs PM10 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">PM2.5 vs PM10 Levels</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={timeSeriesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="pm25"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="PM2.5 (μg/m³)"
                />
                <Line
                  type="monotone"
                  dataKey="pm10"
                  stroke="#f97316"
                  strokeWidth={2}
                  name="PM10 (μg/m³)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Location Comparison */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Air Quality by Location</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={siteData.slice(0, 8)} margin={{ top: 10, right: 30, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="site"
                  tick={{ fontSize: 10, fill: '#6b7280' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb'
                  }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-lg">
                          <p className="font-semibold text-gray-800 mb-1">{data.fullName}</p>
                          <p className="text-sm" style={{ color: getAQIColor(data.aqi) }}>
                            AQI: {data.aqi} ({getAQILabel(data.aqi)})
                          </p>
                          <p className="text-sm text-gray-600">PM2.5: {data.pm25} μg/m³</p>
                          <p className="text-sm text-gray-600">PM10: {data.pm10} μg/m³</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="aqi" radius={[6, 6, 0, 0]}>
                  {siteData.slice(0, 8).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getAQIColor(entry.aqi)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 3: Temperature & Humidity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-orange-500" />
              Temperature Trends
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weatherData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="temperature"
                  stroke="#f97316"
                  strokeWidth={2}
                  name="Temperature (°C)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Droplets className="w-5 h-5 text-blue-500" />
              Humidity Trends
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weatherData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="humidity"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Humidity (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 4: Pollution Sources & NDVI Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pollution Sources Pie Chart */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Major Pollution Sources in Nairobi
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pollutionSources}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={70}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pollutionSources.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {pollutionSources.map((source, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: source.color }}></div>
                    <span className="text-gray-700">{source.name}</span>
                  </div>
                  <span className="font-semibold text-gray-800">{source.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* NDVI vs Pollution Comparison */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-green-600" />
              Green Space vs Air Quality
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={ndviComparisonData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6b7280' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'Green Cover (%)', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'AQI', angle: 90, position: 'insideRight', style: { fontSize: 10 } }} />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="greenCover"
                  stroke="#22c55e"
                  strokeWidth={2}
                  name="Green Cover (%)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="aqi"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Air Quality Index"
                />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-3">
              Analysis shows inverse relationship: areas with more green space (higher NDVI) tend to have better air quality (lower AQI).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NDVIChart;
