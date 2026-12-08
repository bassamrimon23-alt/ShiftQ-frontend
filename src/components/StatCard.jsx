import { theme } from "../theme";

export default function StatCard({ title, value, hint }) {
  return (
    <div
      style={{
        background: theme.card,
        border: `1px solid ${theme.border}`,
        borderRadius: 16,
        padding: "18px 20px",
        minWidth: 200,
        flex: 1,
        fontFamily: theme.font,
      }}
    >
      <div style={{ fontSize: 12, color: theme.muted }}>{title}</div>
      <div style={{ fontSize: 31, fontWeight: 700, color: theme.text, margin: "6px 0" }}>{value}</div>
      {hint && <div style={{ fontSize: 11, color: theme.muted }}>{hint}</div>}
    </div>
  );
}
