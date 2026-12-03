const rivetsTop = Array.from({ length: 13 }, (_, i) => i);
const rivetsSide = Array.from({ length: 8 }, (_, i) => i);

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
    </div>
  );
}
