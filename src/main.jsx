import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import GlobalModalProvider from "./components/global/GlobalModalProvider.jsx";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GlobalModalProvider>
    <App />
    </GlobalModalProvider>
    <ToastContainer position="top-right" autoClose={3000} />
  </React.StrictMode>
);
