import React from 'react';
import { Cloud, Sun, Layers, Map, Home, Wind, Eye, BarChart3 } from 'lucide-react';

export function ToolbarControls({ 
    onToggleWeather, 
    onToggleDaylight,
    onToggleLayerList,
    onToggleLegend,
    onToggleAirQuality,
    onTogglePollutionViz,
    onToggleAnalytics,
    onResetView,
    showWeather,
    showDaylight,
    showLayerList,
    showLegend,
    showAirQuality,
    showPollutionViz,
    showAnalytics
}) {
    return (
        <div className="bg-white rounded-lg shadow-lg p-2 flex flex-col gap-2">
            {/* Weather Toggle */}
            <button
                onClick={onToggleWeather}
                className={`p-3 rounded transition-all ${
                    showWeather 
                        ? 'bg-green-900 text-white hover:bg-blue-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Toggle Weather"
            >
                <Cloud size={20} />
            </button>

            {/* Daylight Toggle */}
            <button
                onClick={onToggleDaylight}
                className={`p-3 rounded transition-all ${
                    showDaylight 
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Toggle Daylight"
            >
                <Sun size={20} />
            </button>

            {/* Layer List Toggle */}
            <button
                onClick={onToggleLayerList}
                className={`p-3 rounded transition-all ${
                    showLayerList 
                        ? 'bg-green-900 text-white hover:bg-green-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Toggle Layer List"
            >
                <Layers size={20} />
            </button>

            {/* Legend Toggle */}
            <button
                onClick={onToggleLegend}
                className={`p-3 rounded transition-all ${
                    showLegend 
                        ? 'bg-green-900 text-white hover:bg-purple-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Toggle Legend"
            >
                <Map size={20} />
            </button>

            {/* Air Quality Toggle */}
            <button
                onClick={onToggleAirQuality}
                className={`p-3 rounded transition-all ${
                    showAirQuality 
                        ? 'bg-indigo-500 text-white hover:bg-indigo-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Toggle Air Quality Sensors"
            >
                <Wind size={20} />
            </button>

            {/* Pollution Visualization Toggle */}
            <button
                onClick={onTogglePollutionViz}
                className={`p-3 rounded transition-all ${
                    showPollutionViz 
                        ? 'bg-red-500 text-white hover:bg-red-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Toggle Pollution Visualization"
            >
                <Eye size={20} />
            </button>

            {/* Analytics Dashboard Toggle */}
            <button
                onClick={onToggleAnalytics}
                className={`p-3 rounded transition-all ${
                    showAnalytics 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Analytics Dashboard"
            >
                <BarChart3 size={20} />
            </button>

            {/* Divider */}
            <div className="border-t border-gray-300 my-1" />

            {/* Reset View */}
            <button
                onClick={onResetView}
                className="p-3 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all"
                title="Reset View"
            >
                <Home size={20} />
            </button>
        </div>
    );
}