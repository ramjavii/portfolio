import type { CSSProperties } from "react";

type GaugeProps = {
  label: string;
  value?: number;
  className?: string;
};

export function Gauge({ label, value = 62, className }: GaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const angle = -90 + (clamped / 100) * 180;
  const style = { "--needle-angle": `${angle}deg` } as CSSProperties;

  return (
    <div
      className={`gauge${className ? ` ${className}` : ""}`}
      role="img"
      aria-label={`${label}: ${clamped}%`}
    >
      <div className="gauge-face" style={style}>
        <span className="gauge-needle" />
        <span className="gauge-hub" />
      </div>
      <span className="gauge-label">{label}</span>
    </div>
  );
}
