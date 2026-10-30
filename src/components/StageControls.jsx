import { COLORWAYS } from "../config.js";

export default function StageControls({ colorway, onColorway, view, onView }) {
  return (
    <div className="controls">
      <div className="seg" role="group" aria-label="View">
        {["front", "back"].map((k) => (
          <button key={k} type="button" aria-pressed={view === k} onClick={() => onView(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="sw" role="group" aria-label="Colour">
        <span className="lbl">{COLORWAYS[colorway].label}</span>
        {Object.keys(COLORWAYS).map((k) => (
          <button
            key={k}
            type="button"
            className={`dot ${k}`}
            aria-pressed={colorway === k}
            aria-label={COLORWAYS[k].label}
            onClick={() => onColorway(k)}
          />
        ))}
      </div>
    </div>
  );
}
