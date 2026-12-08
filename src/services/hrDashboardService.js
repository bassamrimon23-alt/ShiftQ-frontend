const data = {
  firstName: 'Sarah',
  stats: { present: 248, working: 231, branches: 8, onLeave: 17, pendingLeave: 3, rate: '94.6%' },
  attendance: [
    { label: 'Mon', value: 188, value2: 12 }, { label: 'Tue', value: 230, value2: 9 },
    { label: 'Wed', value: 264, value2: 15 }, { label: 'Thu', value: 252, value2: 11 },
    { label: 'Fri', value: 222, value2: 18 }, { label: 'Sat', value: 134, value2: 4 },
    { label: 'Sun', value: 100, value2: 3 },
  ],
  distribution: [
    { label: 'Present', value: 63, color: '#007ba7' },
    { label: 'On leave', value: 16, color: '#21815a' },
    { label: 'Late', value: 12, color: '#f5a524' },
    { label: 'Absent', value: 9, color: '#ff2d95' },
  ],
  recent: [
    { id: 1, initials: 'OM', name: 'Omar Mahmoud', role: 'Product Designer', checkIn: '08:54 AM', branch: 'Maadi', status: 'On time', tone: 'ontime' },
    { id: 2, initials: 'NK', name: 'Nour Khaled', role: 'HR Specialist', checkIn: '09:12 AM', branch: 'Nasr City', status: 'Late', tone: 'late' },
    { id: 3, initials: 'YA', name: 'Youssef Adel', role: 'Account Manager', checkIn: '08:47 AM', branch: 'Maadi', status: 'On time', tone: 'ontime' },
    { id: 4, initials: 'ML', name: 'Mariam Lotfy', role: 'Marketing Lead', checkIn: '\u2014', branch: 'New Cairo', status: 'On leave', tone: 'leave' },
  ],
  insights: [
    { id: 1, title: 'Unusual absence pattern', text: '3 employees from Sales have overlapping absences this week.', meta: 'Maadi branch \u00B7 18 min ago' },
    { id: 2, title: 'Overtime trend detected', text: 'Support team overtime is up 18% compared to last month.', meta: 'Support department \u00B7 1 hr ago' },
  ],
};

// Mock service: swap the body with a real API call later.
export function getHRDashboard() {
  return new Promise((resolve) => setTimeout(() => resolve(data), 150));
}
