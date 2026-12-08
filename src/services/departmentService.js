const departments = [
  { id: 1, name: 'People', employees: 46, manager: 'Sarah Ahmed', status: 'Active' },
  { id: 2, name: 'Product', employees: 62, manager: 'Omar Mahmoud', status: 'Active' },
  { id: 3, name: 'Sales', employees: 78, manager: 'Nour Khaled', status: 'Active' },
  { id: 4, name: 'Support', employees: 38, manager: 'Youssef Adel', status: 'Active' },
  { id: 5, name: 'Marketing', employees: 24, manager: 'Mariam Lotfy', status: 'Active' },
];

// Mock service: swap the body with a real API call later.
export function getDepartments() {
  return new Promise((resolve) => setTimeout(() => resolve(departments), 150));
}

export function addDepartment(data) {
  return Promise.resolve({ id: Date.now(), employees: 0, status: 'Active', ...data });
}
