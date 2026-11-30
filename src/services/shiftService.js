import { shifts, employees, delay } from "./mock/data";

export const shiftService = {
  getAll: () => delay(shifts),
  create: (data) => {
    const shift = { id: Date.now(), days: [], ...data };
    shifts.push(shift);
    return delay(shift);
  },
  update: (id, data) => {
    const i = shifts.findIndex((s) => s.id === Number(id));
    shifts[i] = { ...shifts[i], ...data };
    return delay(shifts[i]);
  },
  remove: (id) => {
    const i = shifts.findIndex((s) => s.id === Number(id));
    if (i > -1) shifts.splice(i, 1);
    return delay({ success: true });
  },
  assign: (shiftId, employeeIds) => {
    employees.forEach((e) => {
      if (employeeIds.includes(e.id)) e.shiftId = Number(shiftId);
    });
    return delay({ success: true });
  },
};
