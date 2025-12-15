// src/hooks/useSceneView.js
import { useEffect, useRef, useState } from "react";
import WebScene from "@arcgis/core/WebScene";
import SceneView from "@arcgis/core/views/SceneView";

export const useSceneView = (portalItemId, options = {}) => {
  const mapDiv = useRef(null);
  const viewRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!mapDiv.current) {
      console.log("mapDiv.current is null");
      return;
    }

    console.log("Initializing WebScene with ID:", portalItemId);
    
    let view = null;
    let isMounted = true;

    const initializeView = async () => {
      try {
        setIsLoading(true);
        
        const webscene = new WebScene({
          portalItem: {
            id: portalItemId
          }
        });

        console.log("Loading WebScene...");
        await webscene.load();
        
        // Suppress CIM symbology warnings
        webscene.allLayers.forEach(layer => {
          if (layer.loadWarnings && layer.loadWarnings.length > 0) {
            // Silently acknowledge warnings without logging
            layer.loadWarnings = [];
          }
        });
        
        console.log("WebScene loaded successfully");

        if (!isMounted) {
          console.log("Component unmounted, aborting");
          return;
        }

        console.log("Creating SceneView...");
        view = new SceneView({
          container: mapDiv.current,
          map: webscene,
          ...options
        });

        viewRef.current = view;

        console.log("Waiting for view to be ready...");
        await view.when();
        console.log("SceneView ready!");

        if (isMounted) {
          setIsLoading(false);
          setError(null);
        }
      } catch (err) {
        console.error("Error in initializeView:", err);
        if (isMounted) {
          setError(err);
          setIsLoading(false);
        }
      }
    };

    initializeView();

    return () => {
      console.log("Cleanup: destroying view");
      isMounted = false;
      if (view) {
        view.destroy();
      }
      viewRef.current = null;
    };
  }, [portalItemId]);

  return { mapDiv, view: viewRef.current, isLoading, error };
};