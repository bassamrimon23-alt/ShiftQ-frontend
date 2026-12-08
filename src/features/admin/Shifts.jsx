import { useEffect, useState } from "react";
import { shiftService } from "../../services/shiftService";
import { employeeService } from "../../services/employeeService";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

const ALL_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const emptyForm = { name: "", start: "08:00", end: "16:00", days: [] };
const fieldStyle = { display: "block", width: "100%", padding: 8, marginBottom: 12, boxSizing: "border-box" };

function Shifts() {
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [assignShift, setAssignShift] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  async function load() {
    const [s, e] = await Promise.all([shiftService.getAll(), employeeService.getAll()]);
    setShifts(s);
    setEmployees(e);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function openEdit(shift) {
    setEditingId(shift.id);
    setForm({ name: shift.name, start: shift.start, end: shift.end, days: shift.days });
  }

  function toggleDay(day) {
    const days = form.days.includes(day)
      ? form.days.filter((d) => d !== day)
      : [...form.days, day];
    setForm({ ...form, days });
  }

  async function handleSave() {
    if (!form.name.trim()) {
      alert("Shift name is required");
      return;
    }
    if (form.days.length === 0) {
      alert("Select at least one day");
      return;
    }
    if (editingId) await shiftService.update(editingId, form);
    else await shiftService.create(form);
    setForm(null);
    load();
  }

  async function handleDelete(shift) {
    if (!window.confirm(`Delete ${shift.name} shift?`)) return;
    await shiftService.remove(shift.id);
    load();
  }

  function openAssign(shift) {
    setAssignShift(shift);
    setSelectedIds(employees.filter((e) => e.shiftId === shift.id).map((e) => e.id));
  }

  function toggleEmployee(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleAssign() {
    const removed = employees.filter(
      (e) => e.shiftId === assignShift.id && !selectedIds.includes(e.id)
    );
    await Promise.all(removed.map((e) => employeeService.update(e.id, { shiftId: null })));
    await shiftService.assign(assignShift.id, selectedIds);
    setAssignShift(null);
    load();
  }

  const count = (shiftId) => employees.filter((e) => e.shiftId === shiftId).length;

  const columns = [
    { key: "name", label: "Shift" },
    { key: "time", label: "Time", render: (r) => `${r.start} - ${r.end}` },
    { key: "days", label: "Days", render: (r) => r.days.join(", ") },
    { key: "count", label: "Employees", render: (r) => count(r.id) },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <>
          <button onClick={() => openAssign(r)}>Assign</button>{" "}
          <button onClick={() => openEdit(r)}>Edit</button>{" "}
          <button onClick={() => handleDelete(r)}>Delete</button>
        </>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Shifts</h2>
        <button className="btn-primary" onClick={openAdd}>+ Add Shift</button>
      </div>

      <div style={{ marginTop: 16 }}>
        <DataTable columns={columns} data={shifts} emptyText="No shifts yet" />
      </div>

      <Modal open={!!form} title={editingId ? "Edit Shift" : "Add Shift"} onClose={() => setForm(null)}>
        {form && (
          <div>
            <input style={fieldStyle} placeholder="Shift name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
              <label>Start <input type="time" value={form.start}
                onChange={(e) => setForm({ ...form, start: e.target.value })} /></label>
              <label>End <input type="time" value={form.end}
                onChange={(e) => setForm({ ...form, end: e.target.value })} /></label>
            </div>
            <div style={{ marginBottom: 12 }}>
              {ALL_DAYS.map((d) => (
                <label key={d} style={{ marginRight: 10 }}>
                  <input type="checkbox" checked={form.days.includes(d)} onChange={() => toggleDay(d)} /> {d}
                </label>
              ))}
            </div>
            <button className="btn-primary" onClick={handleSave}>Save</button>{" "}
            <button onClick={() => setForm(null)}>Cancel</button>
          </div>
        )}
      </Modal>

      <Modal open={!!assignShift} title={`Assign employees: ${assignShift?.name || ""}`} onClose={() => setAssignShift(null)}>
        {assignShift && (
          <div>
            <div style={{ maxHeight: 280, overflowY: "auto", marginBottom: 12 }}>
              {employees.map((e) => (
                <label key={e.id} style={{ display: "block", padding: "4px 0" }}>
                  <input type="checkbox" checked={selectedIds.includes(e.id)} onChange={() => toggleEmployee(e.id)} /> {e.name}
                  <span style={{ color: "#888", fontSize: 12 }}> ({e.department})</span>
                </label>
              ))}
            </div>
            <button className="btn-primary" onClick={handleAssign}>Save</button>{" "}
            <button onClick={() => setAssignShift(null)}>Cancel</button>
          </div>
        )}
      </Modal>
    </div>
  );
}

export { Shifts };
export default Shifts;
