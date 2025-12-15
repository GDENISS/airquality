import React, { useEffect, useRef } from 'react';
import LayerList from '@arcgis/core/widgets/LayerList';
import { WidgetContainer } from '../ui/WidgetContainer';

export function LayerListWidget({ view }) {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);

  useEffect(() => {
    if (!view || !containerRef.current) return;

    const layerList = new LayerList({
      view: view,
      container: containerRef.current,
    });

    widgetRef.current = layerList;

    return () => {
      if (widgetRef.current) {
        widgetRef.current.destroy();
        widgetRef.current = null;
      }
    };
  }, [view]);

  return (
    <WidgetContainer position="top-left" className="w-[220px] top-[180px] max-h-[420px] overflow-y-auto">
      <div ref={containerRef} className="esri-widget" />
    </WidgetContainer>
  );
}