import { useEffect, useRef, useState } from "react";
import { createStage } from "../three/stage.js";
import badge from "../assets/badge.png";

// Owns the 3D canvas. Everything else in the app just passes it a colourway
// and an optional view ("front" | "back").
export default function HoodieStage({ colorway, view, onDrag }) {
  const canvasHost = useRef(null);
  const stage = useRef(null);
  const dragCallback = useRef(onDrag);
  dragCallback.current = onDrag;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      stage.current = createStage(canvasHost.current, { onDrag: () => dragCallback.current() });
      stage.current.setColor(colorway);
    } catch {
      setFailed(true); // WebGL switched off or not supported
    }
    return () => {
      stage.current?.dispose();
      stage.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stage.current?.setColor(colorway);
  }, [colorway]);

  useEffect(() => {
    if (view) stage.current?.setView(view);
  }, [view]);

  return (
    <div className="stage" role="img" aria-label="Interactive 3D preview of the Signature Hoodie. Drag to turn it.">
      <div className="stage-canvas" ref={canvasHost} />
      {failed ? (
        <div className="fallback">
          <img src={badge} alt="" />
          <p>The 3D preview needs WebGL, which this browser has turned off. The hoodie is still coming.</p>
        </div>
      ) : (
        <div className="hint">Drag to turn</div>
      )}
    </div>
  );
}
