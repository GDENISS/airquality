import React, { useEffect, useRef, useState } from 'react';
import { useSceneView } from '../../hooks/useSceneView';
import { useAirQualityData } from '../../hooks/useAirQualityData';
import { createAirQualityLayer } from '../../utils/AirQualityLayer';
import { ToolbarControls } from './ToolbarControls';
import { WeatherWidget } from './WeatherWidget';
import { DaylightWidget } from './DaylightWidget';
import { LayerListWidget } from './LayerListWidget';
import { LegendWidget } from './LegendWidget';
import { NavigationControls } from './NavigationControls';
import { NAIROBI_CENTER } from '../../constants/mapConstants';
import { RefreshCw } from 'lucide-react';

export function AirQualityScene() {
    const [showWeather, setShowWeather] = useState(true);
    const [showDaylight, setShowDaylight] = useState(false);
    const [showLayerList, setShowLayerList] = useState(false);
    const [showLegend, setShowLegend] = useState(true);
    const airQualityLayerRef = useRef(null);

    const { mapDiv, view, isLoading, error } = useSceneView("fae6aefecf824d0197f0e84571bc15cd");
    
    // Replace with your Flask API URL
    const { data: airQualityData, loading: dataLoading, error: dataError } = useAirQualityData(
        'http://127.0.0.1:5000/api/stations',
        60000 // Refresh every 60 seconds
    );

    // Add air quality layer when data is available
    useEffect(() => {
        if (!view || !airQualityData || airQualityData.length === 0) return;

        // Remove existing layer if any
        if (airQualityLayerRef.current) {
            view.map.remove(airQualityLayerRef.current);
        }

        // Create and add new layer
        const layer = createAirQualityLayer(airQualityData);
        airQualityLayerRef.current = layer;
        view.map.add(layer);

        console.log(`Added ${airQualityData.length} air quality sensors to map`);

        return () => {
            if (airQualityLayerRef.current && view) {
                view.map.remove(airQualityLayerRef.current);
            }
        };
    }, [view, airQualityData]);

    const handleToggleWeather = () => setShowWeather((prev) => !prev);
    const handleToggleDaylight = () => setShowDaylight((prev) => !prev);
    const handleToggleLayerList = () => setShowLayerList((prev) => !prev);
    const handleToggleLegend = () => setShowLegend((prev) => !prev);

    const handleResetView = () => {
        if (view) {
            view.goTo({
                center: [NAIROBI_CENTER.longitude, NAIROBI_CENTER.latitude],
                zoom: 12,
                tilt: 60,
            });
        }
    };

    return (
        <div className="relative w-full h-screen bg-gray-900">
            {/* Main Scene Container */}
            <div ref={mapDiv} className="w-full h-full" />

            {/* Error Display */}
            {(error || dataError) && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-red-100 px-6 py-4 rounded-lg shadow-xl max-w-md">
                        <p className="text-lg font-semibold text-red-700">Error</p>
                        <p className="text-sm text-red-600">{error?.message || dataError}</p>
                    </div>
                </div>
            )}

            {/* Loading Indicators */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white px-6 py-4 rounded-lg shadow-xl">
                        <p className="text-lg font-semibold">Loading 3D Scene...</p>
                    </div>
                </div>
            )}

            {/* Data Loading Indicator */}
            {dataLoading && !isLoading && (
                <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-30">
                    <div className="bg-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                        <RefreshCw className="animate-spin" size={16} />
                        <span className="text-sm font-medium">Loading air quality data...</span>
                    </div>
                </div>
            )}

            {/* Widgets and Controls */}
            {!isLoading && view && (
                <>
                    {/* Top-Right: Toolbar Controls */}
                    <div className="absolute top-4 right-4 z-10">
                        <ToolbarControls
                            onToggleWeather={handleToggleWeather}
                            onToggleDaylight={handleToggleDaylight}
                            onToggleLayerList={handleToggleLayerList}
                            onToggleLegend={handleToggleLegend}
                            onResetView={handleResetView}
                            showWeather={showWeather}
                            showDaylight={showDaylight}
                            showLayerList={showLayerList}
                            showLegend={showLegend}
                        />
                    </div>

                    {/* Top-Right Below Toolbar: Navigation Controls */}
                    <div className="absolute top-64 right-4 z-10">
                        <NavigationControls view={view} />
                    </div>

                    {/* Bottom-Left: Weather Widget */}
                    {showWeather && (
                        <div className="absolute bottom-4 left-4 z-20">
                            <WeatherWidget view={view} visible={showWeather} />
                        </div>
                    )}

                    {/* Bottom-Right: Daylight Widget */}
                    {showDaylight && (
                        <div className="absolute bottom-20 right-20 z-20">
                            <DaylightWidget view={view} />
                        </div>
                    )}

                    {/* Right Side Panel: Layer List */}
                    {showLayerList && (
                        <div className="absolute top-80 right-4 z-10 max-w-xs max-h-96 overflow-auto bg-white rounded-lg shadow-lg">
                            <LayerListWidget view={view} />
                        </div>
                    )}

                    {/* Left Side Panel: Legend */}
                    {showLegend && (
                        <div className="absolute top-4 left-4 z-10 max-w-xs max-h-[calc(100vh-200px)] overflow-auto bg-white rounded-lg shadow-lg">
                            <LegendWidget view={view} />
                        </div>
                    )}

                    {/* Stats Panel - Top Left */}
                    {airQualityData && (
                        <div className="absolute top-4 left-4 z-30 bg-white rounded-lg shadow-lg p-4 min-w-[200px]">
                            <h3 className="text-sm font-bold mb-2 text-gray-700">Air Quality Stats</h3>
                            <div className="space-y-1 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Total Sensors:</span>
                                    <span className="font-semibold">{airQualityData.length}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Online:</span>
                                    <span className="font-semibold text-green-600">
                                        {airQualityData.filter(s => s.isOnline).length}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Avg AQI:</span>
                                    <span className="font-semibold">
                                        {Math.round(airQualityData.reduce((sum, s) => sum + s.aqi, 0) / airQualityData.length)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}