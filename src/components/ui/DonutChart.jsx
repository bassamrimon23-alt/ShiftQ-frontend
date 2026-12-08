import './ui.css';

export default function DonutChart({ segments, total, caption }) {
  let acc = 0;
  const stops = segments
    .map((s) => {
      const start = acc;
      acc += s.value;
      return `${s.color} ${start}% ${acc}%`;
    })
    .join(', ');

  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: `conic-gradient(${stops})` }}>
        <div className="donut-hole">
          <div className="donut-total">{total}</div>
          <div className="donut-caption">{caption}</div>
        </div>
      </div>
      <div className="donut-legend">
        {segments.map((s) => (
          <div className="donut-legend-row" key={s.label}>
            <span><span className="dot" style={{ background: s.color }} />{s.label}</span>
            <span>{s.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
