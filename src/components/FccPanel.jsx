import { useConnect } from "redux-bundler-hook";

export default function FccPanel() {
  const {
    fccResult: result,
    fccLoading: loading,
    fccError: error,
  } = useConnect(
    "selectFccResult",
    "selectFccLoading",
    "selectFccError"
  );

  // ✨ CRITICAL ARRAY EXTRACTION LAYER
  // Accesses index 0 of the snake_case API payload array safely
  const censusData = result?.results?.[0] || null;

  return (
    <div style={{ padding: "20px", display: "flex", flexDirection: "column", height: "100%", boxSizing: "border-box" }}>
      <h3 style={{ margin: "0 0 12px 0", fontSize: "18px", color: "#0f172a" }}>FCC Census Lookup</h3>

      {loading && (
        <p style={{ color: "#2563eb", fontWeight: "500", margin: "8px 0" }}>
          🔄 Fetching geographic data...
        </p>
      )}

      {error && (
        <p style={{ color: "#dc2626", margin: "8px 0" }}>
          ⚠️ Error: {error}
        </p>
      )}

      {!censusData && !loading && !error && (
        <p style={{ color: "#64748b", margin: "8px 0" }}>
          Click a state on the map to query the FCC Census Area API.
        </p>
      )}

      {censusData && !loading && (
        <div style={{ background: "#ffffff", padding: "12px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
          <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#475569" }}>Location Details</h4>
          
          <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "14px", lineHeight: "1.6", color: "#1e293b" }}>
            {/* ✨ FIXED MAPPINGS: Tied directly to your snake_case JSON schema layout profile */}
            <li><strong>State:</strong> {censusData.state_name || "N/A"} ({censusData.state_code || "N/A"})</li>
            <li><strong>County:</strong> {censusData.county_name || "N/A"}</li>
            <li><strong>FIPS Block:</strong> {censusData.block_fips || "N/A"}</li>
            
            {/* Render bounding box coordinates or raw input keys from state payloads if available */}
            {censusData.bbox && (
              <>
                <li>
                  <strong>BBox Min Lat:</strong> {Number(censusData.bbox[1]).toFixed(4)}
                </li>
                <li>
                  <strong>BBox Min Lon:</strong> {Number(censusData.bbox[0]).toFixed(4)}
                </li>
              </>
            )}
            
            {censusData.block_pop_2020 !== undefined && (
              <li><strong>2020 Pop:</strong> {censusData.block_pop_2020}</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
