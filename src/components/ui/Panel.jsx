import './ui.css';

export default function Panel({ title, subtitle, children }) {
  return (
    <section className="card panel">
      <div className="ui-panel-title">{title}</div>
      {subtitle && <p className="panel-sub">{subtitle}</p>}
      {children}
    </section>
  );
}
