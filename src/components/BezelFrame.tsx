import type { CSSProperties } from "react";
import { Gauge } from "./Gauge";

const rivetsTop = Array.from({ length: 13 }, (_, i) => i);
const rivetsSide = Array.from({ length: 8 }, (_, i) => i);
const knobs = Array.from({ length: 6 }, (_, i) => i);

export function BezelFrame() {
  return (
    <div className="workstation-frame" aria-hidden="true">
      <div className="frame-bokeh" />
      <div className="frame-vignette" />

      <div className="frame-bezel frame-bezel--top">
        {rivetsTop.map((i) => (
          <span key={i} className="frame-rivet" style={{ left: `${3 + i * 7.8}%` }} />
        ))}
        <span className="frame-pipe frame-pipe--top" />
      </div>

      <div className="frame-bezel frame-bezel--left">
        {rivetsSide.map((i) => (
          <span key={i} className="frame-rivet" style={{ top: `${7 + i * 12}%` }} />
        ))}
        <span className="frame-pipe frame-pipe--left" />
      </div>

      <div className="frame-bezel frame-bezel--right">
        {rivetsSide.map((i) => (
          <span key={i} className="frame-rivet" style={{ top: `${7 + i * 12}%` }} />
        ))}
        <span className="frame-pipe frame-pipe--right" />
      </div>

      <span className="frame-gear gear-a" />
      <span className="frame-gear gear-b" />

      <div className="frame-neon">ramjavii.dev</div>

      <div className="frame-console">
        <div className="console-tubes">
          <span className="vacuum-tube vacuum-tube--amber" />
          <span className="vacuum-tube vacuum-tube--gold" />
          <span className="vacuum-tube vacuum-tube--cyan" />
        </div>
        <div className="console-knobs">
          {knobs.map((i) => (
            <span
              key={i}
              className="console-knob"
              style={{ "--knob-angle": `${i * 37 - 70}deg` } as CSSProperties}
            />
          ))}
        </div>
        <span className="console-grille" />
        <span className="console-plate">analytical engine · unit 01</span>
        <div className="console-gauges">
          <Gauge label="psu" value={72} className="gauge--console" />
          <Gauge label="load" value={48} className="gauge--console" />
        </div>
      </div>
    </div>
  );
}
