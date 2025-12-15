import React, { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, TrendingDown, Activity, MapPin, X } from 'lucide-react';

export function AirQualityDashboard({ onClose }) {
  const [historicalData, setHistoricalData] = useState([]);
  const [siteData, setSiteData] = useState([]);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [averages, setAverages] = useState({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/nairobi-air-quality-data.json');
        const jsonData = await response.json();
        
        if (jsonData.data) {
          processData(jsonData.data);
        }
      } catch (error) {
        console.error('Error loading analytics data:', error);
      }
    };

    loadData();
  }, []);

  const processData = (rawData) => {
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
        pm25: parseFloat(avgPM25.toFixed(2)),
        pm10: parseFloat(avgPM10.toFixed(2)),
        aqi: calculateAQI(avgPM25),
        temperature: parseFloat(avgTemp.toFixed(1)),
        humidity: parseFloat(avgHumidity.toFixed(1)),
      };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));

    setTimeSeriesData(timeSeries);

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
      const avgTemp = records.reduce((sum, r) => sum + (r.temperature || 0), 0) / records.length;
      const aqi = calculateAQI(avgPM25);
      
      return {
        site: site.length > 15 ? site.substring(0, 15) + '...' : site,
        fullName: site,
        pm25: parseFloat(avgPM25.toFixed(2)),
        pm10: parseFloat(avgPM10.toFixed(2)),
        aqi: aqi,
        temperature: parseFloat(avgTemp.toFixed(1)),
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
    if (aqi <= 50) return '#00ff00';
    if (aqi <= 100) return '#ffff00';
    if (aqi <= 150) return '#ff7e00';
    if (aqi <= 200) return '#ff0000';
    if (aqi <= 300) return '#8f3f97';
    return '#7e0023';
  };

  return (
    <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-y-auto z-50 p-6">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="fixed top-4 right-4 z-50 bg-red-500 hover:bg-red-600 text-white p-3 rounded-full shadow-lg transition-all"
        title="Close Dashboard"
      >
        <X size={24} />
      </button>

      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Nairobi Air Quality Analytics
        </h1>
        <p className="text-gray-400">Weekly data overview: December 4-11, 2025</p>
      </div>

      {/* Summary Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg p-6 border border-blue-500/30">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-8 h-8 text-blue-400" />
            <span className="text-3xl font-bold" style={{ color: getAQIColor(averages.aqi) }}>
              {averages.aqi}
            </span>
          </div>
          <p className="text-sm text-gray-300">Average AQI</p>
          <p className="text-xs text-gray-500 mt-1">Past 7 days</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg p-6 border border-purple-500/30">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-purple-400" />
            <span className="text-3xl font-bold text-purple-400">{averages.pm25}</span>
          </div>
          <p className="text-sm text-gray-300">Avg PM2.5 (μg/m³)</p>
          <p className="text-xs text-gray-500 mt-1">Fine particles</p>
        </div>

        <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg p-6 border border-green-500/30">
          <div className="flex items-center justify-between mb-2">
            <TrendingDown className="w-8 h-8 text-green-400" />
            <span className="text-3xl font-bold text-green-400">{averages.pm10}</span>
          </div>
          <p className="text-sm text-gray-300">Avg PM10 (μg/m³)</p>
          <p className="text-xs text-gray-500 mt-1">Coarse particles</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 rounded-lg p-6 border border-orange-500/30">
          <div className="flex items-center justify-between mb-2">
            <MapPin className="w-8 h-8 text-orange-400" />
            <span className="text-3xl font-bold text-orange-400">{averages.sites}</span>
          </div>
          <p className="text-sm text-gray-300">Monitoring Sites</p>
          <p className="text-xs text-gray-500 mt-1">{averages.records} readings</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Time Series - AQI Trend */}
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-bold mb-4">Air Quality Index Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timeSeriesData}>
              <defs>
                <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#f3f4f6' }}
              />
              <Legend />
              <Area type="monotone" dataKey="aqi" stroke="#8884d8" fillOpacity={1} fill="url(#colorAqi)" name="AQI" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* PM2.5 and PM10 Comparison */}
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-bold mb-4">Particulate Matter Levels (PM2.5 vs PM10)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#f3f4f6' }}
              />
              <Legend />
              <Line type="monotone" dataKey="pm25" stroke="#a78bfa" strokeWidth={3} dot={{ r: 4 }} name="PM2.5" />
              <Line type="monotone" dataKey="pm10" stroke="#34d399" strokeWidth={3} dot={{ r: 4 }} name="PM10" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Site Comparison */}
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-bold mb-4">Average AQI by Location</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={siteData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis type="number" stroke="#9ca3af" />
              <YAxis dataKey="site" type="category" width={150} stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#f3f4f6' }}
                formatter={(value, name, props) => {
                  if (name === 'aqi') return [value, props.payload.fullName];
                  return [value, name];
                }}
              />
              <Bar dataKey="aqi" fill="#f59e0b" name="Average AQI" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Temperature & Humidity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold mb-4">Temperature Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="temperature" stroke="#f59e0b" fillOpacity={1} fill="url(#colorTemp)" name="Temperature (°C)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold mb-4">Humidity Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="colorHumidity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="humidity" stroke="#3b82f6" fillOpacity={1} fill="url(#colorHumidity)" name="Humidity (%)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
