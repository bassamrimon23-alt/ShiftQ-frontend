import { theme } from "../theme";

export default function DataTable({ columns, data, emptyText = "No data" }) {
  const box = {
    background: theme.card,
    border: `1px solid ${theme.border}`,
    borderRadius: 16,
    padding: 16,
    overflowX: "auto",
    fontFamily: theme.font,
  };

  if (!data || data.length === 0) {
    return <div style={{ ...box, color: theme.muted, fontSize: 13 }}>{emptyText}</div>;
  }

  return (
    <div style={box}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: theme.bg }}>
            {columns.map((c) => (
              <th
                key={c.key}
                style={{
                  textAlign: "left",
                  padding: "10px 16px",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                  color: theme.muted,
                }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => (
                <td
                  key={c.key}
                  style={{
                    padding: "14px 16px",
                    fontSize: 13,
                    color: theme.text,
                    borderBottom: `1px solid ${theme.border}`,
                  }}
                >
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
