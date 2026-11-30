export default function DataTable({ columns, data, emptyText = "No data" }) {
  if (!data || data.length === 0) return <p>{emptyText}</p>;
  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} style={{ textAlign: "left", padding: 8, borderBottom: "2px solid #ddd" }}>{c.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id}>
            {columns.map((c) => (
              <td key={c.key} style={{ padding: 8, borderBottom: "1px solid #eee" }}>
                {c.render ? c.render(row) : row[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
