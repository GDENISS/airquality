import { useEffect, useRef, useState } from 'react';
import {
  createPollutionRoadsLayer,
  createPollutionPlumesLayer,
  createPollutionHeatLayer,
  clearPollutionCache,
} from '../utils/pollutionVisualization';

/**
 * Custom hook to manage immersive pollution visualization layers
 * @param {Object} view - ArcGIS SceneView instance
 * @param {Array} sensorData - Air quality sensor data
 * @param {Object} options - Visualization options
 * @returns {Object} - Layer controls and state
 */
export const usePollutionVisualization = (view, sensorData, options = {}) => {
  const {
    showRoads = true,
    showPlumes = true,
    showHeatZones = true,
  } = options;

  const roadsLayerRef = useRef(null);
  const plumesLayerRef = useRef(null);
  const heatLayerRef = useRef(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);

  // Initialize pollution visualization layers
  useEffect(() => {
    if (!view) return;

    const initLayers = async () => {
      try {
        console.log('Creating pollution visualization layers...');

        // Create and add roads pollution layer (queries actual road geometry)
        if (showRoads) {
          try {
            const roadsLayer = await createPollutionRoadsLayer(view, sensorData);
            roadsLayerRef.current = roadsLayer;
            view.map.add(roadsLayer);
            console.log('Roads pollution layer added successfully');
          } catch (err) {
            console.error('Failed to create roads layer:', err);
            setError(err);
          }
        }

        // Create pollution visualization for roads only
        // Heat zones disabled to avoid clutter

        setIsLoaded(true);
        setError(null);
      } catch (err) {
        console.error('Error creating pollution visualization:', err);
        setError(err);
        setIsLoaded(false);
      }
    };

    initLayers();

    // Cleanup: remove layers on unmount
    return () => {
      if (roadsLayerRef.current && view.map) {
        view.map.remove(roadsLayerRef.current);
        roadsLayerRef.current = null;
      }
      setIsLoaded(false);
    };
  }, [view, showRoads, showPlumes, showHeatZones]);

  // Update layers when sensor data changes
  useEffect(() => {
    if (!view || !sensorData || sensorData.length === 0) return;

    const updateLayers = async () => {
      console.log('Updating pollution visualization with new data...');
      
      // Clear cache for fresh calculations
      clearPollutionCache();
      
      // Update roads layer
      if (showRoads && roadsLayerRef.current) {
        try {
          view.map.remove(roadsLayerRef.current);
          const newRoadsLayer = await createPollutionRoadsLayer(view, sensorData);
          roadsLayerRef.current = newRoadsLayer;
          view.map.add(newRoadsLayer);
          console.log('Roads layer updated');
        } catch (err) {
          console.error('Failed to update roads layer:', err);
        }
      }

      // Plumes layer not used for cleaner visualization
    };

    updateLayers();
  }, [sensorData, view, showRoads, showPlumes]);

  return {
    roadsLayer: roadsLayerRef.current,
    plumesLayer: plumesLayerRef.current,
    heatLayer: heatLayerRef.current,
    isLoaded,
    error,
  };
};
