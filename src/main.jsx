import React from "react";
import { createRoot } from "react-dom/client";
import { ReduxBundlerProvider } from "redux-bundler-hook"; // Strict required hook provider
import store from "./store.js"; // Shared single store instance
import App from "./App.jsx";
import "./styles.css";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <React.StrictMode>
    {/* Passes the compiled shared instance natively into the hook context listener */}
    <ReduxBundlerProvider store={store}>
      <App />
    </ReduxBundlerProvider>
  </React.StrictMode>
);
