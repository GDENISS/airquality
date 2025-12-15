import React, { useEffect, useRef } from 'react';
import Legend from '@arcgis/core/widgets/Legend';
import { WidgetContainer } from '../ui/WidgetContainer';

// Air Quality Index categories with colors matching the visualization
const AQI_CATEGORIES = [
  {
    label: 'Good',
    range: '0-50',
    color: 'rgb(0, 255, 0)',
    description: 'Air quality is satisfactory',
  },
  {
    label: 'Moderate',
    range: '51-100',
    color: 'rgb(255, 255, 0)',
    description: 'Acceptable air quality',
  },
  {
    label: 'Unhealthy for Sensitive',
    range: '101-150',
    color: 'rgb(255, 126, 0)',
    description: 'May affect sensitive groups',
  },
  {
    label: 'Unhealthy',
    range: '151+',
    color: 'rgb(255, 0, 0)',
    description: 'Everyone may experience effects',
  },
];

export function LegendWidget({ view }) {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);

  useEffect(() => {
    if (!view || !containerRef.current) return;

    const legend = new Legend({
      view: view,
      container: containerRef.current,
    });

    widgetRef.current = legend;

    return () => {
      if (widgetRef.current) {
        widgetRef.current.destroy();
        widgetRef.current = null;
      }
    };
  }, [view]);

  return (
    <div className="absolute bottom-4 left-4 z-20 w-[320px] max-w-[340px] max-h-[calc(100vh-120px)] overflow-y-auto">
      {/* Custom Air Quality Legend */}
      <div className="bg-white rounded-lg shadow-lg mb-2 p-4">
        <h3 className="text-sm font-bold text-gray-800 mb-3 border-b pb-2">
          Air Quality Index (AQI)
        </h3>
        <div className="space-y-2">
          {AQI_CATEGORIES.map((category, index) => (
            <div key={index} className="flex items-start gap-3">
              {/* Color indicator */}
              <div className="flex-shrink-0 mt-1">
                <div
                  className="w-8 h-8 rounded border border-gray-300 shadow-sm"
                  style={{ backgroundColor: category.color }}
                  title={category.label}
                />
              </div>
              
              {/* Category info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-800">
                    {category.label}
                  </span>
                  <span className="text-xs font-mono text-gray-600 whitespace-nowrap">
                    {category.range}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {category.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        
        {/* Visualization note */}
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            <strong>Road Visualization:</strong> Width and height indicate pollution intensity
          </p>
        </div>
      </div>

      {/* ArcGIS Default Legend */}
      <div className="bg-white rounded-lg shadow-lg">
        <div ref={containerRef} className="esri-widget" />
      </div>
    </div>
  );
}
