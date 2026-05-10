import React from "react";
import ReactDOM from "react-dom/client";
import "../../src/styles.css";
import { PopupApp } from "../../src/components/PopupApp";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <PopupApp />
  </React.StrictMode>
);

