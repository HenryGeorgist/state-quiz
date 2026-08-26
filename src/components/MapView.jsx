import { useEffect, useRef, useState } from "react";
import { useConnect } from "redux-bundler-hook";

import Map from "ol/Map.js";
import View from "ol/View.js";
import { fromLonLat } from "ol/proj.js";

import { loadUsStatesGeoJSON, createStatesLayer, makeStateStyle } from "../layers/us-states.js";

export default function MapView({ target, phase }) {
  const mapElementRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerInstanceRef = useRef(null);
  const [error, setError] = useState(null);

  // Bind the global guess thunk directly from your application's store context
  const { doQuizGuess } = useConnect("doQuizGuess");

  useEffect(() => {
    if (!mapElementRef.current) return;

    // 1. Initialize Map
    const map = new Map({
      target: mapElementRef.current,
      layers: [], 
      view: new View({
        center: fromLonLat([-98.5, 39.5]), 
        zoom: 3.8,
      }),
    });

    mapInstanceRef.current = map;

    const el = map.getTargetElement();
    if (el) el.style.background = "#ffffff";

    // 2. Bind strict single-click handlers
    map.on("singleclick", (event) => {
      const coordinate = event.coordinate;
      let clickedStateName = null;

      // Extract geometry features under the cursor location pixel coordinate array
      map.forEachFeatureAtPixel(event.pixel, (feature) => {
        // ✨ CASE-INSENSITIVE VALUE RESOLUTION: Checks all common GeoJSON nomenclature keys
        clickedStateName = feature.get("name") || feature.get("NAME") || feature.get("Name");
        return true; // Stop loop once first intersection matches
      });

      console.log(`[MapView Click] Captured Feature: "${clickedStateName}" at pixel location.`);

      if (doQuizGuess) {
        doQuizGuess(clickedStateName, coordinate);
      }
    });

    // 3. Asynchronously load boundary vectors
    let cancelled = false;
    loadUsStatesGeoJSON()
      .then((geoJsonText) => {
        if (cancelled) return;

        const rawLayerOutput = createStatesLayer(geoJsonText);
        const nativeLayer = rawLayerOutput?.layer || rawLayerOutput;
        
        if (nativeLayer) {
          layerInstanceRef.current = nativeLayer;
          map.addLayer(nativeLayer);
          nativeLayer.setStyle(makeStateStyle({ target, phase }));
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || String(err));
      });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget(null);
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update dynamic rendering rules whenever game state mutations commit
  useEffect(() => {
    const nativeLayer = layerInstanceRef.current;
    if (nativeLayer && typeof nativeLayer.setStyle === "function") {
      nativeLayer.setStyle(makeStateStyle({ target, phase }));
    }
  }, [target, phase]);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {error && (
        <div style={{ position: "absolute", top: "10px", left: "10px", background: "#fff5f5", color: "#c53030", padding: "8px", borderRadius: "4px", zIndex: 10 }}>
          Could not load state data: {error}
        </div>
      )}
      <div ref={mapElementRef} className="ol-map-canvas" style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
