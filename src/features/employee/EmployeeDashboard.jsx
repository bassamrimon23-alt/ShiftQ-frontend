import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { employeeService } from "../../services/employeeService";
import { shiftService } from "../../services/shiftService";
import { attendanceService } from "../../services/attendanceService";
import { leaveService } from "../../services/leaveService";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import DataTable from "../../components/DataTable";

function EmployeeDashboard() {
  const { user } = useAuth();
  const [emp, setEmp] = useState(null);
  const [shift, setShift] = useState(null);
  const [today, setToday] = useState(null);
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    async function load() {
      const all = await employeeService.getAll();
      const me =
        all.find((e) => e.email === user?.email || e.name === user?.name) || all[0];
      const [shifts, att, myLeaves] = await Promise.all([
        shiftService.getAll(),
        attendanceService.getTodayByEmployee(me.id),
        leaveService.getByEmployee(me.id),
      ]);
      setEmp(me);
      setShift(shifts.find((s) => s.id === me.shiftId));
      setToday(att);
      setLeaves(myLeaves);
    }
    load();
  }, [user]);

  async function handleCheckIn() {
    setToday(await attendanceService.checkIn(emp.id));
  }

  async function handleCheckOut() {
    setToday(await attendanceService.checkOut(emp.id));
  }

  if (!emp) return <p>Loading...</p>;

  const leaveColumns = [
    { key: "type", label: "Type" },
    { key: "from", label: "From" },
    { key: "to", label: "To" },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <h2>Welcome, {emp.name}</h2>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "16px 0" }}>
        <StatCard title="Points" value={emp.points} />
        <StatCard title="Leave Balance" value={`${emp.leaveBalance} days`} />
        <StatCard title="Today" value={today ? today.status : "not checked in"} />
      </div>

      <div style={{ background: "#fff", border: "1px solid #e4e8ec", borderRadius: 16, padding: 20, marginBottom: 24 }}>
        <h3>Today's Shift</h3>
        {shift ? (
          <p>{shift.name}: {shift.start} - {shift.end}</p>
        ) : (
          <p>No shift assigned</p>
        )}
        <p>
          Check-in: {today?.checkIn || "--"} | Check-out: {today?.checkOut || "--"}
        </p>
        <button className="btn-primary" onClick={handleCheckIn} disabled={!!today?.checkIn}>Check In</button>{" "}
        <button onClick={handleCheckOut} disabled={!today?.checkIn || !!today?.checkOut}>Check Out</button>
      </div>

      <h3>My Leave Requests</h3>
      <DataTable columns={leaveColumns} data={leaves} emptyText="No leave requests" />
    </div>
  );
}

export { EmployeeDashboard };
export default EmployeeDashboard;
