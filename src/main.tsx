import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/dancing-script/latin-600.css";
import "@fontsource/itim/thai-400.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/noto-sans-thai/400.css";
import "@fontsource/noto-sans-thai/500.css";
import "@fontsource/noto-sans-thai/600.css";
import App from "./App";
import { fillWhenAsked } from "./openPresentation";
import { shareRefresh } from "./refresh";
import "./styles.css";
import "./history.css";

fillWhenAsked();
const root = ReactDOM.createRoot(document.getElementById("root")!);
let start = 0;
const render = () =>
  root.render(
    <React.StrictMode>
      <App key={start} />
    </React.StrictMode>,
  );
render();
shareRefresh(() => {
  start++;
  render();
});
