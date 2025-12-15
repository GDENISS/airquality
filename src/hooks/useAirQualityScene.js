// src/hooks/useAirQualityScene.js
import { useEffect, useRef, useState } from 'react';
import { createAirQualityLayer, updateAirQualityLayer } from '../utils/airQualityLayer';

/**
 * Custom hook to manage Air Quality layer in ArcGIS Scene
 * Adds layer to scene and updates it when data changes
 * @param {Object} view - ArcGIS SceneView instance
 * @param {Array} sensorData - Air quality sensor data from API
 * @param {boolean} enabled - Whether to show the layer
 * @returns {Object} - { layer, isLayerLoaded, layerError }
 */
export const useAirQualityScene = (view, sensorData, enabled = true) => {
  const layerRef = useRef(null);
  const [isLayerLoaded, setIsLayerLoaded] = useState(false);
  const [layerError, setLayerError] = useState(null);

  // Initialize layer when view is ready
  useEffect(() => {
    if (!view || !enabled) {
      return;
    }

    const initLayer = async () => {
      try {
        console.log('======= AIR QUALITY LAYER INITIALIZATION =======');
        console.log('Sensor data available:', sensorData?.length || 0);
        console.log('Enabled:', enabled);
        
        // Create the layer with initial data
        const layer = createAirQualityLayer(sensorData);
        layerRef.current = layer;

        console.log('Adding layer to map...');
        // Add layer to the map
        view.map.add(layer);

        console.log('Waiting for layer to load...');
        // Wait for layer to load
        await layer.when();
        
        console.log('✓ Air quality layer successfully added to scene');
        console.log('Layer visible:', layer.visible);
        console.log('Layer opacity:', layer.opacity);
        console.log('======= LAYER INITIALIZATION COMPLETE =======');
        
        setIsLayerLoaded(true);
        setLayerError(null);
      } catch (error) {
        console.error('Error initializing air quality layer:', error);
        setLayerError(error);
        setIsLayerLoaded(false);
      }
    };

    initLayer();

    // Cleanup: remove layer when component unmounts or view changes
    return () => {
      if (layerRef.current && view.map) {
        view.map.remove(layerRef.current);
        layerRef.current = null;
        setIsLayerLoaded(false);
      }
    };
  }, [view, enabled]);

  // Update layer when sensor data changes
  useEffect(() => {
    if (!layerRef.current || !sensorData || sensorData.length === 0 || !isLayerLoaded) {
      return;
    }

    console.log('Updating air quality layer with new data...');
    updateAirQualityLayer(layerRef.current, sensorData);
  }, [sensorData, isLayerLoaded]);

  return {
    layer: layerRef.current,
    isLayerLoaded,
    layerError,
  };
};
