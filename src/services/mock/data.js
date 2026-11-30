export const employees = [
  { id: 1, name: "Gerges Nabil", email: "gerges@shiftq.com", department: "Engineering", position: "Developer", shiftId: 1, status: "active", points: 120, leaveBalance: 14 },
  { id: 2, name: "Sara Hany", email: "sara@shiftq.com", department: "Design", position: "UI Designer", shiftId: 1, status: "active", points: 95, leaveBalance: 10 },
  { id: 3, name: "Omar Adel", email: "omar@shiftq.com", department: "Support", position: "Agent", shiftId: 2, status: "active", points: 70, leaveBalance: 7 },
  { id: 4, name: "Nour Samy", email: "nour@shiftq.com", department: "Support", position: "Agent", shiftId: 2, status: "inactive", points: 40, leaveBalance: 3 },
  { id: 5, name: "Youssef Ali", email: "youssef@shiftq.com", department: "Sales", position: "Sales Rep", shiftId: 3, status: "active", points: 150, leaveBalance: 12 },
];

export const shifts = [
  { id: 1, name: "Morning", start: "08:00", end: "16:00", days: ["Sun", "Mon", "Tue", "Wed", "Thu"] },
  { id: 2, name: "Evening", start: "16:00", end: "00:00", days: ["Sun", "Mon", "Tue", "Wed", "Thu"] },
  { id: 3, name: "Weekend", start: "10:00", end: "18:00", days: ["Fri", "Sat"] },
];

export const attendanceToday = [
  { employeeId: 1, status: "present", checkIn: "08:02", checkOut: null },
  { employeeId: 2, status: "late", checkIn: "08:40", checkOut: null },
  { employeeId: 3, status: "absent", checkIn: null, checkOut: null },
  { employeeId: 5, status: "present", checkIn: "09:58", checkOut: null },
];

export const leaveRequests = [
  { id: 1, employeeId: 2, type: "Annual", from: "2026-12-05", to: "2026-12-08", status: "pending" },
  { id: 2, employeeId: 3, type: "Sick", from: "2026-12-01", to: "2026-12-02", status: "pending" },
  { id: 3, employeeId: 1, type: "Annual", from: "2026-11-10", to: "2026-11-12", status: "approved" },
];

export const delay = (data, ms = 300) =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms));
