import type { ReactNode } from "react";

/** The physical computer: an iron and brass case whose screen is the whole site. */
export function Monitor({ children }: { children: ReactNode }) {
  return (
    <main className="monitor">
      <div className="monitor-well">{children}</div>
      <div className="monitor-plate" aria-hidden="true">
        <span className="screw" />
        <span className="badge">
          RAMJAVI <span className="badge-model">analytical terminal, model FR-26</span>
        </span>
        <span className="plate-spacer" />
        <span className="knob" />
        <span className="knob knob--b" />
        <span className="led" />
        <span className="screw" />
      </div>
    </main>
  );
}
