import { leaveRequests, delay } from "./mock/data";

export const leaveService = {
  getAll: () => delay(leaveRequests),
  getPending: () => delay(leaveRequests.filter((l) => l.status === "pending")),
  getByEmployee: (employeeId) =>
    delay(leaveRequests.filter((l) => l.employeeId === Number(employeeId))),
  create: (data) => {
    const req = { id: Date.now(), status: "pending", ...data };
    leaveRequests.push(req);
    return delay(req);
  },
  updateStatus: (id, status) => {
    const req = leaveRequests.find((l) => l.id === Number(id));
    if (req) req.status = status;
    return delay(req);
  },
};
