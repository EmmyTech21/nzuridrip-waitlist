import { useState } from "react";
import { BRAND } from "./config.js";
import Header from "./components/Header.jsx";
import HoodieStage from "./components/HoodieStage.jsx";
import StageControls from "./components/StageControls.jsx";
import Signup from "./components/Signup.jsx";
import Details from "./components/Details.jsx";

export default function App() {
  const [colorway, setColorway] = useState("jet");
  const [view, setView] = useState(null); // null while the visitor is dragging

  return (
    <div className="wrap">
      <Header />
      <main className="hero">
        <div className="stage-col">
          <HoodieStage colorway={colorway} view={view} onDrag={() => setView(null)} />
          <StageControls colorway={colorway} onColorway={setColorway} view={view} onView={setView} />
        </div>
        <div className="copy">
          <p className="eyebrow">
            Style {BRAND.style} &middot; {BRAND.drop}
          </p>
          <h1>{BRAND.headline}</h1>
          <p className="lede">{BRAND.lede}</p>
          <Signup colorway={colorway} />
        </div>
      </main>
      <Details />
    </div>
  );
}
