import React, { useEffect, useRef, useState } from 'react';
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import Graphic from '@arcgis/core/Graphic';
import qr from '../../assets/Fliping.png'
import Point from '@arcgis/core/geometry/Point';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import { MapPin, Trash2, Wind, AlertTriangle, RefreshCw, X, Maximize2 } from 'lucide-react';

// Marker symbols for different issue types
const getMarkerSymbol = (type) => {
  const colors = {
    dumpsite: [239, 68, 68],    // Red
    odour: [245, 158, 11],       // Orange
    pollution: [139, 92, 246],   // Purple
    other: [107, 114, 128],      // Gray
  };

  return new SimpleMarkerSymbol({
    color: colors[type] || colors.other,
    size: '16px',
    outline: {
      color: [255, 255, 255],
      width: 2,
    },
  });
};

/**
 * Custom hook to fetch Survey123 data
 * Replace with your actual Survey123 feature service URL
 */
const useSurvey123Data = (serviceUrl, refreshInterval = 300000) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Replace with actual Survey123 feature service URL
      // Example: https://services.arcgis.com/.../FeatureServer/0/query?where=1=1&outFields=*&f=json
      const response = await fetch(serviceUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      // Transform Survey123 feature service response
      const features = result.features || [];
      const transformedData = features.map((feature, index) => ({
        id: feature.attributes.objectid || feature.attributes.OBJECTID || index,
        type: feature.attributes.issue_type || feature.attributes.IssueType || 'other',
        description: feature.attributes.description || feature.attributes.Description || '',
        location: feature.attributes.location || feature.attributes.Location || '',
        lat: feature.geometry?.y || feature.geometry?.latitude || 0,
        lng: feature.geometry?.x || feature.geometry?.longitude || 0,
        reportedBy: feature.attributes.reporter_name || feature.attributes.Name || 'Anonymous',
        timestamp: feature.attributes.created_date || feature.attributes.CreatedDate || new Date().toISOString(),
        photo: feature.attributes.photo_url || feature.attributes.PhotoURL || null,
        severity: feature.attributes.severity || feature.attributes.Severity || 'medium',
      }));

      setData(transformedData);
      setLoading(false);
      console.log(`Loaded ${transformedData.length} crowdsourced reports`);
    } catch (err) {
      console.error('Error fetching Survey123 data:', err);
      setError(err);
      setLoading(false);
      
      // Use mock data as fallback
      setData(getMockData());
    }
  };

  useEffect(() => {
    fetchData();

    if (refreshInterval > 0) {
      const intervalId = setInterval(fetchData, refreshInterval);
      return () => clearInterval(intervalId);
    }
  }, [serviceUrl, refreshInterval]);

  return { data, loading, error, refetch: fetchData };
};

// Mock data for testing (remove when Survey123 is connected)
const getMockData = () => [
  {
    id: 1,
    type: 'dumpsite',
    description: 'Large illegal dumpsite near residential area',
    location: 'Eastleigh, Nairobi',
    lat: -1.2715,
    lng: 36.8362,
    reportedBy: 'John Doe',
    timestamp: '2025-12-05T10:30:00',
    severity: 'high',
  },
  {
    id: 2,
    type: 'odour',
    description: 'Strong sewage smell affecting neighborhood',
    location: 'Industrial Area',
    lat: -1.3167,
    lng: 36.8344,
    reportedBy: 'Jane Smith',
    timestamp: '2025-12-04T14:20:00',
    severity: 'medium',
  },
  {
    id: 3,
    type: 'pollution',
    description: 'Factory emissions causing air pollution',
    location: 'Westlands',
    lat: -1.3044,
    lng: 36.7573,
    reportedBy: 'Community Group',
    timestamp: '2025-12-03T09:15:00',
    severity: 'high',
  },
  {
    id: 4,
    type: 'dumpsite',
    description: 'Overflowing waste bins',
    location: 'CBD',
    lat: -1.2821,
    lng: 36.8219,
    reportedBy: 'Anonymous',
    timestamp: '2025-12-05T08:00:00',
    severity: 'low',
  },
];

// Filter legend component
function FilterLegend({ filters, onFilterChange, issueStats }) {
  const issueTypes = [
    { key: 'dumpsite', label: 'Dumpsites', icon: Trash2, color: '#ef4444' },
    { key: 'odour', label: 'Odour Areas', icon: Wind, color: '#f59e0b' },
    { key: 'pollution', label: 'Pollution', icon: AlertTriangle, color: '#8b5cf6' },
    { key: 'other', label: 'Other Issues', icon: MapPin, color: '#6b7280' },
  ];

  return (
    <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-xl p-4 max-w-xs">
      <h3 className="text-lg font-bold text-gray-800 mb-3">Let's Flip It Campaign</h3>
      <p className="text-xs text-gray-600 mb-4">Community-reported environmental issues</p>
      
      <div className="space-y-2">
        {issueTypes.map(({ key, label, icon: Icon, color }) => (
          <label
            key={key}
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded transition"
          >
            <input
              type="checkbox"
              checked={filters[key]}
              onChange={(e) => onFilterChange(key, e.target.checked)}
              className="w-4 h-4 rounded"
            />
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: color }}
            >
              <Icon className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm text-gray-700 flex-1">{label}</span>
            <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              {issueStats[key] || 0}
            </span>
          </label>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-600">
          <strong>Total Reports:</strong> {Object.values(issueStats).reduce((a, b) => a + b, 0)}
        </div>
      </div>
    </div>
  );
}

/**
 * CrowdSourceMap Component
 * Displays ArcGIS map with Survey123 data markers
 */
export function CrowdSourceMap() {
  const mapDiv = useRef(null);
  const viewRef = useRef(null);
  const graphicsLayerRef = useRef(null);

  const [filters, setFilters] = useState({
    dumpsite: true,
    odour: true,
    pollution: true,
    other: true,
  });

  const [qrExpanded, setQrExpanded] = useState(false);

  // Survey123 Form Configuration
  const SURVEY123_FORM_ID = '9582a5d4c0ea4248b9070f66a3461ebb';
  const SURVEY123_FORM_URL = `https://survey123.arcgis.com/share/${SURVEY123_FORM_ID}`;
  const SURVEY123_SERVICE_URL = `https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/survey123_${SURVEY123_FORM_ID}/FeatureServer/0/query?where=1=1&outFields=*&f=json`;
  
  const { data, loading, error, refetch } = useSurvey123Data(SURVEY123_SERVICE_URL, 300000);

  const handleFilterChange = (type, checked) => {
    setFilters((prev) => ({ ...prev, [type]: checked }));
  };

  // Filter data based on selected filters
  const filteredData = data.filter((item) => filters[item.type]);

  // Calculate statistics
  const issueStats = data.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, {});

  // Initialize ArcGIS Map
  useEffect(() => {
    if (!mapDiv.current) return;

    const map = new Map({
      basemap: 'streets-navigation-vector', // You can change: 'streets', 'satellite', 'hybrid', 'topo', 'gray', 'dark-gray', 'oceans'
    });

    const view = new MapView({
      container: mapDiv.current,
      map: map,
      center: [36.8219, -1.2921], // Nairobi center [lng, lat]
      zoom: 12,
    });

    const graphicsLayer = new GraphicsLayer({
      title: 'Community Reports',
    });
    map.add(graphicsLayer);

    viewRef.current = view;
    graphicsLayerRef.current = graphicsLayer;

    return () => {
      if (view) {
        view.destroy();
      }
    };
  }, []);

  // Update markers when data or filters change
  useEffect(() => {
    if (!graphicsLayerRef.current) return;

    // Clear existing graphics
    graphicsLayerRef.current.removeAll();

    // Add filtered markers
    filteredData.forEach((item) => {
      const point = new Point({
        longitude: item.lng,
        latitude: item.lat,
      });

      const symbol = getMarkerSymbol(item.type);

      const popupTemplate = {
        title: item.type.charAt(0).toUpperCase() + item.type.slice(1).replace('_', ' '),
        content: `
          <div class="p-2">
            <p class="text-sm mb-2">${item.description}</p>
            <div class="text-xs space-y-1">
              <div><strong>Location:</strong> ${item.location}</div>
              <div><strong>Reported by:</strong> ${item.reportedBy}</div>
              <div><strong>Date:</strong> ${new Date(item.timestamp).toLocaleDateString()}</div>
              <div><strong>Severity:</strong> <span class="px-2 py-1 rounded text-xs font-semibold ${
                item.severity === 'high'
                  ? 'bg-red-100 text-red-700'
                  : item.severity === 'medium'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-green-100 text-green-700'
              }">${item.severity}</span></div>
            </div>
            ${item.photo ? `<img src="${item.photo}" alt="Issue" class="mt-2 rounded w-full h-32 object-cover" />` : ''}
          </div>
        `,
      };

      const graphic = new Graphic({
        geometry: point,
        symbol: symbol,
        attributes: item,
        popupTemplate: popupTemplate,
      });

      graphicsLayerRef.current.add(graphic);
    });
  }, [filteredData]);

  return (
    <div className="relative w-full h-screen">
      {/* ArcGIS Map Container */}
      <div ref={mapDiv} className="w-full h-full" />

      {/* Filter Legend */}
      <FilterLegend
        filters={filters}
        onFilterChange={handleFilterChange}
        issueStats={issueStats}
      />

      {/* Status Indicator */}
      <div className="absolute top-4 right-4 z-[1000] bg-white rounded-lg shadow-lg px-4 py-2">
        <div className="flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              loading ? 'bg-yellow-500 animate-pulse' : error ? 'bg-red-500' : 'bg-green-500'
            }`}
          ></div>
          <span className="text-sm font-semibold">
            {loading ? 'Loading...' : error ? 'Using mock data' : `${data.length} reports`}
          </span>
          <button
            onClick={refetch}
            className="ml-2 p-1 hover:bg-gray-100 rounded transition"
            title="Refresh data"
          >
            <RefreshCw className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Toggleable QR Code Widget */}
      <div className="absolute bottom-6 right-6 z-[1000]">
        {!qrExpanded ? (
          // Minimized button
          <button
            onClick={() => setQrExpanded(true)}
            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center gap-2 group animate-pulse-slow"
          >
            <MapPin className="w-6 h-6" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap font-semibold">
              Join Campaign
            </span>
            <Maximize2 className="w-5 h-5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ) : (
          // Expanded QR Card
          <div className="bg-gradient-to-r from-green-600 via-green-500 to-green-600 rounded-2xl shadow-2xl p-4 max-w-md animate-in slide-in-from-bottom-4">
            <div className="bg-white rounded-xl p-3 relative">
              {/* Close button */}
              <button
                onClick={() => setQrExpanded(false)}
                className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition z-10"
                title="Minimize"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-3">
                <h3 className="text-lg font-bold text-green-800 mb-1">
                   Let's Flip It Campaign
                </h3>
                <p className="text-xs text-gray-600">
                  Scan to report issues
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                {/* QR Code */}
                <div className="bg-white p-2 rounded-lg border-2 border-green-500 shadow-lg shrink-0">
                  <img 
                    src={qr}
                    alt="Survey QR Code"
                    className="w-24 h-24"
                  />
                </div>
                
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-gray-700">
                      <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-[10px] shrink-0">1</span>
                      <span>Scan code</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-700">
                      <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-[10px] shrink-0">2</span>
                      <span>Report issue</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-700">
                      <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-[10px] shrink-0">3</span>
                      <span>See on map</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => window.open(SURVEY123_FORM_URL, '_blank')}
                    className="mt-2 w-full bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition text-xs"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Click Here
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CrowdSourceMap;
