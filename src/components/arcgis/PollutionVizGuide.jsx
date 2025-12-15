import React, { useState } from 'react';
import { X, Info } from 'lucide-react';

export function PollutionVizGuide({ show, onClose }) {
  if (!show) return null;

  return (
    <div className="absolute top-20 right-4 z-20 bg-white rounded-lg shadow-xl p-5 max-w-md">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-bold text-gray-800">Pollution Visualization Guide</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded transition"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <div className="space-y-4 text-sm">
        {/* Road Visualization */}
        <div>
          <h4 className="font-semibold text-gray-700 mb-2">🛣️ Road Pollution</h4>
          <p className="text-gray-600 mb-2">
            Colored tubes along major roads show pollution concentration
          </p>
          <div className="space-y-1 ml-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-600">Green: Good (0-50 AQI)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
              <span className="text-xs text-gray-600">Yellow: Moderate (51-100 AQI)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-orange-500"></div>
              <span className="text-xs text-gray-600">Orange: Unhealthy for Sensitive (101-150)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span className="text-xs text-gray-600">Red: Unhealthy (150+ AQI)</span>
            </div>
          </div>
        </div>

        {/* Heat Zones */}
        <div className="pt-3 border-t border-gray-200">
          <h4 className="font-semibold text-gray-700 mb-2">🌡️ Pollution Heat Zones</h4>
          <p className="text-gray-600">
            Semi-transparent areas show pollution concentration zones. Brighter colors indicate higher pollution levels.
          </p>
        </div>

        {/* Plumes */}
        <div className="pt-3 border-t border-gray-200">
          <h4 className="font-semibold text-gray-700 mb-2">💨 Pollution Plumes</h4>
          <p className="text-gray-600">
            Cone-shaped markers rise from high pollution areas, with size and color indicating severity.
          </p>
        </div>

        {/* Tips */}
        <div className="pt-3 border-t border-gray-200 bg-blue-50 p-3 rounded">
          <p className="text-xs text-blue-800 font-semibold mb-1">💡 Tip:</p>
          <p className="text-xs text-blue-700">
            Click on colored roads or zones to see detailed pollution information for that area.
          </p>
        </div>
      </div>
    </div>
  );
}
