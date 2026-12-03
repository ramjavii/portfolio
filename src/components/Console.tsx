import type { CSSProperties } from "react";
import { consoleReadouts } from "@/data/portfolio";

const knobs = Array.from({ length: 6 }, (_, i) => i);

export function Console() {
  return (
    <aside className="frame-console" aria-label="At a glance">
      <div className="console-tubes" aria-hidden="true">
        <span className="vacuum-tube" />
        <span className="vacuum-tube" />
      </div>
      <div className="console-knobs" aria-hidden="true">
        {knobs.map((i) => (
          <span
            key={i}
            className="console-knob"
            style={{ "--knob-angle": `${i * 37 - 70}deg` } as CSSProperties}
          />
        ))}
      </div>
      <span className="console-neon" aria-hidden="true">
        ramjavii.dev
      </span>
      <dl className="console-readouts">
        {consoleReadouts.map((r) => (
          <div key={r.label} className="readout">
            <dt className="readout-label">{r.label}</dt>
            <dd className="readout-digits">
              {Array.from(r.value).map((d, i) => (
                <span key={i} className="nixie">
                  {d}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
