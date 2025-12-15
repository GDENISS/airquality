import React, { useRef, useState } from 'react';
import { useSceneView } from '../../hooks/useSceneView';
import { useAirQualityData } from '../../hooks/useAirQualityData';
import { useAirQualityScene } from '../../hooks/useAirQualityScene';
import { usePollutionVisualization } from '../../hooks/usePollutionVisualization';
import { ToolbarControls } from './ToolbarControls';
import { WeatherWidget } from './WeatherWidget';
import { DaylightWidget } from './DaylightWidget';
import { LayerListWidget } from './LayerListWidget';
import { LegendWidget } from './LegendWidget';
import { NavigationControls } from './NavigationControls';
import { PollutionVizGuide } from './PollutionVizGuide';
import { AirQualityDashboard } from '../analytics/AirQualityDashboard';
import { Info } from 'lucide-react';
import { NAIROBI_CENTER } from '../../constants/mapConstants';
import { AIR_QUALITY_CONFIG } from '../../constants/airQualityConfig';

export function ArcGISScene() {
    const viewContainerRef = useRef(null);
    const [showWeather, setShowWeather] = useState(true);
    const [showDaylight, setShowDaylight] = useState(false);
    const [showLayerList, setShowLayerList] = useState(false);
    const [showLegend, setShowLegend] = useState(false);
    const [showAirQuality, setShowAirQuality] = useState(true);
    const [showPollutionViz, setShowPollutionViz] = useState(true);
    const [showVizGuide, setShowVizGuide] = useState(false);
    const [showAnalytics, setShowAnalytics] = useState(false);
    
    // Fetch air quality data from AirQo API with auto-refresh
    const { data: sensorData, loading: dataLoading, error: dataError, refetch } = useAirQualityData(
        AIR_QUALITY_CONFIG,
        AIR_QUALITY_CONFIG.autoRefresh ? AIR_QUALITY_CONFIG.refreshInterval : 0
    );

    const { mapDiv, view, isLoading, error } = useSceneView("fae6aefecf824d0197f0e84571bc15cd");
    
    // Add air quality layer to scene with live data (sensor markers)
    const { isLayerLoaded, layerError } = useAirQualityScene(view, sensorData, showAirQuality);
    
    // Road pollution visualization overlay
    const { isLoaded: isPollutionLoaded } = usePollutionVisualization(view, sensorData, {
        showRoads: showPollutionViz,
        showPlumes: false,
        showHeatZones: false,
    });

    const handleToggleWeather = () => {
        setShowWeather((prev) => !prev);
    };

    const handleToggleDaylight = () => {
        setShowDaylight((prev) => !prev);
    };

    const handleToggleLayerList = () => {
        setShowLayerList((prev) => !prev);
    };

    const handleToggleLegend = () => {
        setShowLegend((prev) => !prev);
    };

    const handleToggleAirQuality = () => {
        setShowAirQuality((prev) => !prev);
    };

    const handleTogglePollutionViz = () => {
        setShowPollutionViz((prev) => !prev);
    };

    const handleToggleAnalytics = () => {
        setShowAnalytics((prev) => !prev);
    };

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
        <div className="relative w-full h-screen">
            {/* Main Scene Container */}
            <div ref={mapDiv} className="w-full h-full" />

            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-red-100 px-6 py-4 rounded-lg shadow-xl">
                        <p className="text-lg font-semibold text-red-700">Error loading scene</p>
                        <p className="text-sm text-red-600">{error.message}</p>
                    </div>
                </div>
            )}

            {/* Loading Indicator */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white px-6 py-4 rounded-lg shadow-xl">
                        <p className="text-lg font-semibold">Loading 3D Scene...</p>
                    </div>
                </div>
            )}

            {/* Air Quality Data Status */}
            {!isLoading && view && (
                <div className="absolute top-4 left-4 z-10 bg-white px-4 py-2 rounded-lg shadow-lg">
                    <div className="flex items-center justify-between space-x-2">
                        <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${dataLoading ? 'bg-yellow-500 animate-pulse' : dataError ? 'bg-red-500' : 'bg-green-500'}`}></div>
                            <div>
                                <p className="text-sm font-semibold">
                                    {dataLoading ? 'Loading sensors...' : dataError ? 'API Error' : `${sensorData.length} sensors`}
                                </p>
                                {dataError && (
                                    <p className="text-xs text-red-600">{dataError.message}</p>
                                )}
                                {!dataLoading && !dataError && sensorData.length > 0 && (
                                    <button 
                                        onClick={refetch}
                                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                                    >
                                        Refresh
                                    </button>
                                )}
                            </div>
                        </div>
                        {showPollutionViz && (
                            <button
                                onClick={() => setShowVizGuide(!showVizGuide)}
                                className="ml-2 p-1 hover:bg-gray-100 rounded transition"
                                title="Visualization Guide"
                            >
                                <Info className="w-4 h-4 text-blue-500" />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Pollution Visualization Guide */}
            {!isLoading && view && showPollutionViz && (
                <PollutionVizGuide 
                    show={showVizGuide} 
                    onClose={() => setShowVizGuide(false)} 
                />
            )}

            {/* Widgets and Controls - Organized Layout */}
            {!isLoading && view && (
                <>
                    {/* Top-Right: Toolbar Controls */}
                    <div className="absolute top-4 right-4 z-10">
                        <ToolbarControls
                            onToggleWeather={handleToggleWeather}
                            onToggleDaylight={handleToggleDaylight}
                            onToggleLayerList={handleToggleLayerList}
                            onToggleLegend={handleToggleLegend}
                            onToggleAirQuality={handleToggleAirQuality}
                            onTogglePollutionViz={handleTogglePollutionViz}
                            onToggleAnalytics={handleToggleAnalytics}
                            onResetView={handleResetView}
                            showWeather={showWeather}
                            showDaylight={showDaylight}
                            showLayerList={showLayerList}
                            showLegend={showLegend}
                            showAirQuality={showAirQuality}
                            showPollutionViz={showPollutionViz}
                            showAnalytics={showAnalytics}
                        />
                    </div>

                    {/* Top-Right Below Toolbar: Navigation Controls */}
                    <div className="absolute top-64 right-4 z-10">
                        <NavigationControls view={view} />
                    </div>

                    {/* Bottom-Left: Weather Widget (conditional) */}
                    {showWeather && (
                        <div className="absolute bottom-4 left-4 z-20">
                            <WeatherWidget view={view} visible={showWeather} />
                        </div>
                    )}

                    {/* Bottom-Right: Daylight Widget (conditional) */}
                    {showDaylight && (
                        <div className="absolute bottom-20 right-20 z-20">
                            <DaylightWidget view={view} />
                        </div>
                    )}

                    {/* Right Side Panel: Layer List (conditional) */}
                    {showLayerList && (
                        <div className="absolute top-80 right-4 z-10 max-w-xs max-h-96 overflow-auto bg-white rounded-lg shadow-lg">
                            <LayerListWidget view={view} />
                        </div>
                    )}

                    {/* Left Side Panel: Legend (conditional) */}
                    {showLegend && <LegendWidget view={view} />}
                </>
            )}

            {/* Analytics Dashboard Overlay */}
            {showAnalytics && <AirQualityDashboard onClose={handleToggleAnalytics} />}
        </div>
    );
}