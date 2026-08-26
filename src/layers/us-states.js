
import GeoJSON from "ol/format/GeoJSON.js";
import VectorLayer from "ol/layer/Vector.js";
import VectorSource from "ol/source/Vector.js";
import { Style, Fill, Stroke } from "ol/style.js";

export const US_STATES_URL =
  "https://cdn.jsdelivr.net/gh/PublicaMundi/MappingAPI@master/data/geojson/us-states.json";

export function loadUsStatesGeoJSON() {
  return fetch(US_STATES_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to fetch US states (${res.status})`);
      return res.text();
    });
}

// ✨ FIX: Updated to match your bundle's lowercase phase names
export function makeStateStyle({ target, phase }) {
  const correctStyle = new Style({
    fill: new Fill({ color: "rgba(46,125,50,0.85)" }), // Green
    stroke: new Stroke({ color: "#1b5e20", width: 2.5 }),
  });

  const revealedStyle = new Style({
    fill: new Fill({ color: "rgba(255,193,7,0.85)" }), // Yellow
    stroke: new Stroke({ color: "#e65100", width: 2.5 }),
  });

  const baseStyle = new Style({
    fill: new Fill({ color: "#ffffff" }), // White base
    stroke: new Stroke({ color: "#000000", width: 1.5 }),
  });

  return (feature) => {
    const stateName = feature.get("name");
    const isTarget = target && stateName === target;

    // ✨ UPDATED: Treats "guessing-capital" and "correct" as green highlighted targets
    if (isTarget && (phase === "correct" || phase === "guessing-capital")) {
      return correctStyle;
    }
    if (isTarget && phase === "revealed") {
      return revealedStyle;
    }
    return baseStyle;
  };
}

export function createStatesLayer(geoJsonText) {
  const features = new GeoJSON().readFeatures(geoJsonText, {
    dataProjection: "EPSG:4326",
    featureProjection: "EPSG:3857",
  });

  const vectorSource = new VectorSource({
    features: features,
  });

  return new VectorLayer({
    source: vectorSource,
    style: makeStateStyle({ target: null, phase: "guessing" }),
  });
}
