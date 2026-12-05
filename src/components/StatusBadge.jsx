const styles = {
  present: ["#e3f4ec", "#166547"],
  active: ["#e3f4ec", "#166547"],
  approved: ["#e3f4ec", "#166547"],
  late: ["#fdf0dc", "#92520b"],
  pending: ["#fdf0dc", "#92520b"],
  absent: ["#ffe3ef", "#b4125f"],
  rejected: ["#ffe3ef", "#b4125f"],
  inactive: ["#eceff1", "#414950"],
};

export default function StatusBadge({ status }) {
  const [bg, color] = styles[status] || ["#eceff1", "#414950"];
  return (
    <span
      style={{
        background: bg,
        color,
        padding: "4px 12px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
        textTransform: "capitalize",
        whiteSpace: "nowrap",
      }}
    >
      {status}
    </span>
  );
}
