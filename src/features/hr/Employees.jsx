import { useEffect, useState } from "react";
import { employeeService } from "../../services/employeeService";
import { shiftService } from "../../services/shiftService";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";

const emptyForm = { name: "", email: "", department: "", position: "", status: "active" };
const fieldStyle = { display: "block", width: "100%", padding: 8, marginBottom: 12, boxSizing: "border-box" };

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);

  async function load() {
    const [e, s] = await Promise.all([employeeService.getAll(), shiftService.getAll()]);
    setEmployees(e);
    setShifts(s);
  }

  useEffect(() => {
    load();
  }, []);

  const departments = [...new Set(employees.map((e) => e.department))];

  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    const matchSearch = e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q);
    const matchDept = dept === "all" || e.department === dept;
    const matchStatus = status === "all" || e.status === status;
    return matchSearch && matchDept && matchStatus;
  });

  const shiftName = (id) => shifts.find((s) => s.id === id)?.name || "No shift";

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function openEdit(emp) {
    setEditingId(emp.id);
    setForm({
      name: emp.name,
      email: emp.email,
      department: emp.department,
      position: emp.position,
      status: emp.status,
    });
  }

  async function handleSave() {
    if (!form.name.trim() || !form.email.trim()) {
      alert("Name and email are required");
      return;
    }
    if (editingId) await employeeService.update(editingId, form);
    else await employeeService.create(form);
    setForm(null);
    load();
  }

  async function handleDelete(emp) {
    if (!window.confirm(`Delete ${emp.name}?`)) return;
    await employeeService.remove(emp.id);
    load();
  }

  const columns = [
    { key: "name", label: "Name" },
    { key: "department", label: "Department" },
    { key: "position", label: "Position" },
    { key: "shift", label: "Shift", render: (r) => shiftName(r.shiftId) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <>
          <button onClick={() => setSelected(r)}>View</button>{" "}
          <button onClick={() => openEdit(r)}>Edit</button>{" "}
          <button onClick={() => handleDelete(r)}>Delete</button>
        </>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Employees</h2>
        <button className="btn-primary" onClick={openAdd}>+ Add Employee</button>
      </div>

      <div style={{ display: "flex", gap: 12, margin: "16px 0" }}>
        <input
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: 8, flex: 1 }}
        />
        <select value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="all">All departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} emptyText="No employees found" />

      <Modal open={!!form} title={editingId ? "Edit Employee" : "Add Employee"} onClose={() => setForm(null)}>
        {form && (
          <div>
            <input style={fieldStyle} placeholder="Full name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input style={fieldStyle} placeholder="Email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input style={fieldStyle} placeholder="Department" value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })} />
            <input style={fieldStyle} placeholder="Position" value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })} />
            <select style={fieldStyle} value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button className="btn-primary" onClick={handleSave}>Save</button>{" "}
            <button onClick={() => setForm(null)}>Cancel</button>
          </div>
        )}
      </Modal>

      <Modal open={!!selected} title="Employee Details" onClose={() => setSelected(null)}>
        {selected && (
          <div style={{ lineHeight: 1.8 }}>
            <div><b>Name:</b> {selected.name}</div>
            <div><b>Email:</b> {selected.email}</div>
            <div><b>Department:</b> {selected.department}</div>
            <div><b>Position:</b> {selected.position}</div>
            <div><b>Shift:</b> {shiftName(selected.shiftId)}</div>
            <div><b>Points:</b> {selected.points}</div>
            <div><b>Leave balance:</b> {selected.leaveBalance} days</div>
            <div><b>Status:</b> <StatusBadge status={selected.status} /></div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export { Employees };
export default Employees;
