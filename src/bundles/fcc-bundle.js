import { toLonLat } from "ol/proj";

export const fccBundle = {
  name: "fcc",

  getInitialState: () => ({
    result: null,
    loading: false,
    error: null,
  }),

  // Redux-bundler needs a standard reducer function evaluating action types
  reducer: (state, action) => {
    if (!state) state = fccBundle.getInitialState();

    switch (action.type) {
      case "FCC_STARTED":
        return { ...state, loading: true, error: null };
      case "FCC_FINISHED":
        return { ...state, loading: false, result: action.payload };
      case "FCC_FAILED":
        return { ...state, loading: false, error: action.payload };
      default:
        return state;
    }
  },

  // Selectors must strictly start with the word 'select'
  selectFccResult: (state) => state.fcc.result,
  selectFccLoading: (state) => state.fcc.loading,
  selectFccError: (state) => state.fcc.error,

  // Action creators (thunks) must strictly start with the word 'do'
  doFccLookup: (coordinate) => ({ dispatch }) => {
    if (!coordinate) return;
    
    // Convert OpenLayers map projection (EPSG:3857) to GPS coordinates
    const [lon, lat] = toLonLat(coordinate);
    
    dispatch({ type: "FCC_STARTED" });

    fetch(`/fcc/api/census/area?lat=${lat}&lon=${lon}&format=json`)
      .then((res) => {
        if (!res.ok) throw new Error(`FCC API responded ${res.status}`);
        return res.json();
      })
      .then((data) => {
        dispatch({ type: "FCC_FINISHED", payload: data?.results?.[0] ?? null });
      })
      .catch((err) => {
        dispatch({ type: "FCC_FAILED", payload: err.message || String(err) });
      });
  },
};

export default fccBundle;
