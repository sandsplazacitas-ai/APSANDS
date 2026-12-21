import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App.jsx";
createRoot(document.getElementById("root")).render(<App />);

if ("serviceWorker" in navigator && import.meta.env.PROD) { window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {})); }

// Botón "Instalar app" (Android y computadora). En iPhone se instala desde Compartir > Añadir a pantalla de inicio.
let pedido = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); pedido = e;
  if (document.getElementById("instalar")) return;
  const b = document.createElement("button");
  b.id = "instalar"; b.className = "btn p"; b.textContent = "📲 Instalar app";
  b.style.cssText = "position:fixed;right:14px;bottom:90px;z-index:60;box-shadow:0 10px 26px rgba(0,100,95,.35)";
  b.onclick = async () => { b.remove(); if (pedido) { pedido.prompt(); await pedido.userChoice.catch(() => {}); pedido = null; } };
  document.body.appendChild(b);
});
window.addEventListener("appinstalled", () => { const b = document.getElementById("instalar"); if (b) b.remove(); });
