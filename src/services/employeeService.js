import { employees, delay } from "./mock/data";

export const employeeService = {
  getAll: () => delay(employees),
  getById: (id) => delay(employees.find((e) => e.id === Number(id))),
  create: (data) => {
    const emp = { id: Date.now(), status: "active", points: 0, leaveBalance: 21, ...data };
    employees.push(emp);
    return delay(emp);
  },
  update: (id, data) => {
    const i = employees.findIndex((e) => e.id === Number(id));
    employees[i] = { ...employees[i], ...data };
    return delay(employees[i]);
  },
  remove: (id) => {
    const i = employees.findIndex((e) => e.id === Number(id));
    if (i > -1) employees.splice(i, 1);
    return delay({ success: true });
  },
};
