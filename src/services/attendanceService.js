import { attendanceToday, delay } from "./mock/data";

const now = () => new Date().toTimeString().slice(0, 5);

export const attendanceService = {
  getToday: () => delay(attendanceToday),
  getTodayByEmployee: (employeeId) =>
    delay(attendanceToday.find((a) => a.employeeId === Number(employeeId)) || null),
  checkIn: (employeeId) => {
    let rec = attendanceToday.find((a) => a.employeeId === Number(employeeId));
    if (!rec) {
      rec = { employeeId: Number(employeeId), status: "present", checkIn: now(), checkOut: null };
      attendanceToday.push(rec);
    }
    return delay(rec);
  },
  checkOut: (employeeId) => {
    const rec = attendanceToday.find((a) => a.employeeId === Number(employeeId));
    if (rec) rec.checkOut = now();
    return delay(rec);
  },
};
