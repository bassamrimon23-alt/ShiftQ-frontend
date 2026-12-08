import './ui.css';

export default function BarChart({ data }) {
  const max = Math.max(...data.flatMap((d) => [d.value, d.value2 || 0]), 1);
  const pct = (v) => `${(v / max) * 100}%`;
  return (
    <div className="bar-chart">
      {data.map((d) => (
        <div className="bar-col" key={d.label}>
          <div className="bar-pair">
            <div className="bar" style={{ height: pct(d.value) }} title={`${d.label}: ${d.value}`} />
            {d.value2 != null && (
              <div className="bar bar-alt" style={{ height: pct(d.value2) }} title={`${d.label}: ${d.value2}`} />
            )}
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
