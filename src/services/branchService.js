const branches = [
  { id: 1, name: 'Cairo \u00B7 Main branch', area: 'Maadi', city: 'Cairo', employees: 86, departments: 6, hours: '09:00 AM \u2013 05:00 PM', status: 'Active' },
  { id: 2, name: 'Alexandria \u00B7 North', area: 'Smouha', city: 'Alexandria', employees: 42, departments: 4, hours: '09:00 AM \u2013 05:00 PM', status: 'Active' },
  { id: 3, name: 'New Cairo', area: 'Cairo', city: 'Cairo', employees: 32, departments: 3, hours: '09:00 AM \u2013 05:00 PM', status: 'Active' },
  { id: 4, name: 'Mansoura', area: 'Delta', city: 'Mansoura', employees: 24, departments: 3, hours: '09:00 AM \u2013 05:00 PM', status: 'Needs review' },
  { id: 5, name: 'Heliopolis', area: 'Cairo', city: 'Cairo', employees: 20, departments: 2, hours: '09:00 AM \u2013 05:00 PM', status: 'Active' },
  { id: 6, name: 'Giza', area: 'Cairo', city: 'Cairo', employees: 18, departments: 2, hours: '09:00 AM \u2013 05:00 PM', status: 'Active' },
  { id: 7, name: 'Nasr City', area: 'Cairo', city: 'Cairo', employees: 14, departments: 2, hours: '09:00 AM \u2013 05:00 PM', status: 'Active' },
  { id: 8, name: 'Alexandria \u00B7 East', area: 'Sidi Gaber', city: 'Alexandria', employees: 12, departments: 2, hours: '09:00 AM \u2013 05:00 PM', status: 'Active' },
];

// Mock service: swap the body with a real API call later.
export function getBranches() {
  return new Promise((resolve) => setTimeout(() => resolve(branches), 150));
}

export function addBranch(data) {
  return Promise.resolve({ id: Date.now(), employees: 0, departments: 0, status: 'Active', ...data });
}
