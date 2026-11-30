const colors = {
  present: "#16a34a", approved: "#16a34a", active: "#16a34a",
  late: "#d97706", pending: "#d97706",
  absent: "#dc2626", rejected: "#dc2626", inactive: "#6b7280",
};

export default function StatusBadge({ status }) {
  return (
    <span style={{ background: colors[status] || "#6b7280", color: "#fff", padding: "2px 8px", borderRadius: 12, fontSize: 12 }}>
      {status}
    </span>
  );
}
