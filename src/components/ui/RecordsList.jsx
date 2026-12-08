import './ui.css';

export default function RecordsList({ items }) {
  return (
    <div>
      {items.map((text, i) => (
        <div className="record-row" key={i}>{text}</div>
      ))}
    </div>
  );
}
