import { useEffect, useState } from "react";
import { employeeService } from "../../services/employeeService";
import { attendanceService } from "../../services/attendanceService";
import { leaveService } from "../../services/leaveService";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import DataTable from "../../components/DataTable";

function HRDashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [pending, setPending] = useState([]);

  async function load() {
    const [e, a, p] = await Promise.all([
      employeeService.getAll(),
      attendanceService.getToday(),
      leaveService.getPending(),
    ]);
    setEmployees(e);
    setAttendance(a);
    setPending(p);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDecision(id, status) {
    await leaveService.updateStatus(id, status);
    load();
  }

  const nameOf = (id) => employees.find((e) => e.id === id)?.name || "Unknown";
  const active = employees.filter((e) => e.status === "active");
  const present = attendance.filter((a) => a.status === "present").length;
  const late = attendance.filter((a) => a.status === "late").length;
  const absent = Math.max(active.length - present - late, 0);

  const rows = active.map((e) => {
    const rec = attendance.find((a) => a.employeeId === e.id);
    return {
      id: e.id,
      name: e.name,
      department: e.department,
      status: rec ? rec.status : "absent",
      checkIn: rec?.checkIn || "--",
    };
  });

  const attendanceColumns = [
    { key: "name", label: "Employee" },
    { key: "department", label: "Department" },
    { key: "checkIn", label: "Check-in" },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  const leaveColumns = [
    { key: "employee", label: "Employee", render: (r) => nameOf(r.employeeId) },
    { key: "type", label: "Type" },
    { key: "from", label: "From" },
    { key: "to", label: "To" },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <>
          <button className="btn-primary" onClick={() => handleDecision(r.id, "approved")}>Approve</button>{" "}
          <button onClick={() => handleDecision(r.id, "rejected")}>Reject</button>
        </>
      ),
    },
  ];

  const bars = [
    { label: "Present", value: present, color: "#007ba7" },
    { label: "Late", value: late, color: "#e8a838" },
    { label: "Absent", value: absent, color: "#c9ced3" },
  ];

  return (
    <div>
      <h2>HR Dashboard</h2>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "16px 0" }}>
        <StatCard title="Total Employees" value={employees.length} />
        <StatCard title="Present" value={present} />
        <StatCard title="Late" value={late} />
        <StatCard title="Absent" value={absent} />
        <StatCard title="Pending Leaves" value={pending.length} />
      </div>

      <div style={{ background: "#fff", border: "1px solid #e4e8ec", borderRadius: 16, padding: 20, marginBottom: 24 }}>
        <h3>Today's Attendance</h3>
        {bars.map((b) => (
          <div key={b.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ width: 70 }}>{b.label}</span>
            <div style={{ flex: 1, background: "#eee", borderRadius: 6, height: 14 }}>
              <div
                style={{
                  width: `${active.length ? (b.value / active.length) * 100 : 0}%`,
                  background: b.color,
                  height: "100%",
                  borderRadius: 6,
                }}
              />
            </div>
            <span style={{ width: 24 }}>{b.value}</span>
          </div>
        ))}
      </div>

      <h3>Pending Leave Requests</h3>
      <DataTable columns={leaveColumns} data={pending} emptyText="No pending requests" />

      <h3 style={{ marginTop: 24 }}>Attendance Today</h3>
      <DataTable columns={attendanceColumns} data={rows} emptyText="No data" />
    </div>
  );
}

export { HRDashboard };
export default HRDashboard;
