// Mock service: swap the bodies with real API calls later.
//   getBranchReport(id)     -> GET /api/branches/:id/report?month=YYYY-MM
//   getDepartmentReport(id) -> GET /api/departments/:id/report?month=YYYY-MM
import { getBranches } from './branchService';
import { getDepartments } from './departmentService';

const DAY_FACTORS = [0.95, 1, 0.97, 1, 0.9, 0.5, 0.4];
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function buildReport(entity) {
  const total = entity.employees;
  const seed = entity.id % 10;

  const onLeave = Math.round(total * 0.05);
  const late = Math.round(total * (0.04 + (seed % 4) / 100));
  const absent = Math.round(total * (0.02 + (seed % 3) / 100));
  const onTime = Math.max(0, total - onLeave - late - absent);
  const rate = total ? Math.round(((onTime + late) / total) * 1000) / 10 : 0;

  const pct = (n) => (total ? Math.round((n / total) * 100) : 0);

  return {
    id: entity.id,
    name: entity.name,
    stats: { employees: total, onTime, late, absent, onLeave, rate },
    weekly: DAY_LABELS.map((label, i) => ({
      label,
      value: Math.round(onTime * DAY_FACTORS[i]),
      value2: Math.round(late * DAY_FACTORS[i]),
    })),
    distribution: [
      { label: 'Present', value: pct(onTime), color: '#007ba7' },
      { label: 'On leave', value: pct(onLeave), color: '#21815a' },
      { label: 'Late', value: pct(late), color: '#f5a524' },
      { label: 'Absent', value: pct(absent), color: '#ff2d95' },
    ],
  };
}

export async function getBranchReport(id) {
  const branches = await getBranches();
  const branch = branches.find((b) => b.id === id);
  return branch ? buildReport(branch) : null;
}

export async function getDepartmentReport(id) {
  const departments = await getDepartments();
  const dept = departments.find((d) => d.id === id);
  return dept ? buildReport(dept) : null;
}
