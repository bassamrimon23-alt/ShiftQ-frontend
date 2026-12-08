const data = {
  stats: { employees: 248, branches: 8, departments: 12, units: 4, activeShifts: 36, health: 'Good' },
  activity: [
    { label: 'Mon', value: 60 }, { label: 'Tue', value: 80 }, { label: 'Wed', value: 71 },
    { label: 'Thu', value: 95 }, { label: 'Fri', value: 87 }, { label: 'Sat', value: 100 }, { label: 'Sun', value: 76 },
  ],
  tasks: ['Review 2 access requests', 'Update public holiday calendar'],
  overview: [
    'People team \u00B7 46 employees \u00B7 4 departments \u00B7 Active',
    'Product \u00B7 62 employees \u00B7 3 departments \u00B7 Active',
    'Sales \u00B7 78 employees \u00B7 2 departments \u00B7 Active',
  ],
};

// Mock service: swap the body with a real API call later.
export function getAdminDashboard() {
  return new Promise((resolve) => setTimeout(() => resolve(data), 150));
}
