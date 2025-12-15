import React, { useEffect, useRef } from 'react';
import Weather from '@arcgis/core/widgets/Weather';

export function WeatherWidget({ view, visible = true }) {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);

  useEffect(() => {
    if (!view || !containerRef.current) return;

    const weather = new Weather({
      view: view,
      container: containerRef.current,
    });

    widgetRef.current = weather;

    return () => {
      if (widgetRef.current) {
        widgetRef.current.destroy();
        widgetRef.current = null;
      }
    };
  }, [view]);

  if (!visible) return null;

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ width: '280px' }}>
      <div ref={containerRef} className="esri-widget" />
    </div>
  );
}