import React, { useEffect, useRef } from 'react';
import Daylight from '@arcgis/core/widgets/Daylight';

export function DaylightWidget({ view }) {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);

  useEffect(() => {
    if (!view || !containerRef.current) return;

    const daylight = new Daylight({
      view: view,
      container: containerRef.current,
    });

    widgetRef.current = daylight;

    return () => {
      if (widgetRef.current) {
        widgetRef.current.destroy();
        widgetRef.current = null;
      }
    };
  }, [view]);

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ width: '320px', maxHeight: '400px' }}>
      <div ref={containerRef} className="esri-widget" />
    </div>
  );
}