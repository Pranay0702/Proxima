import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useTheme } from "./shared/theme";
import App from "./App";
import "./index.css";

function Toasts() {
    return <ToastContainer position="bottom-right" theme={useTheme()} />;
}

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <App />
            <Toasts />
        </BrowserRouter>
    </StrictMode>
);