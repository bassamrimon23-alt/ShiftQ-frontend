import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Panel from '../../components/ui/Panel';
import RecordsList from '../../components/ui/RecordsList';
import BarChart from '../../components/ui/BarChart';
import FormModal from '../../components/ui/FormModal';
import { getDepartments, addDepartment } from '../../services/departmentService';

const fields = [
  { name: 'name', label: 'Department name', placeholder: 'e.g. Finance', required: true },
  { name: 'manager', label: 'Manager', placeholder: 'e.g. Sarah Ahmed', required: true },
];

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getDepartments().then(setDepartments);
  }, []);

  const handleAdd = async (values) => {
    const dept = await addDepartment({ name: values.name, manager: values.manager });
    setDepartments((prev) => [...prev, dept]);
    setShowForm(false);
  };

  const assigned = departments.reduce((sum, d) => sum + d.employees, 0);
  const chartData = departments.map((d) => ({ label: d.name, value: d.employees }));

  return (
    <div className="page">
      <PageHeader
        eyebrow="Admin workspace"
        title="Departments"
        subtitle="Organize teams and reporting relationships."
        actionLabel="Add department"
        onAction={() => setShowForm(true)}
      />

      <div className="stats-grid">
        <StatCard label="Departments" value={departments.length} hint="Across 4 business units" icon={'\u25F7'} tone="teal" />
        <StatCard label="Employees" value={assigned} hint="Assigned" icon={'\u2713'} tone="green" />
        <StatCard label="Unassigned" value={4} hint="Resolve assignments" icon={'\u2727'} tone="pink" />
      </div>

      <div className="panels-grid">
        <Panel title="Department overview">
          <div className="chart-wrap"><BarChart data={chartData} /></div>
        </Panel>
        <Panel title="Structure guidance">
          <RecordsList items={['Assign each employee to one primary department. Keep manager relationships current.']} />
        </Panel>
      </div>

      <Panel title="Records">
        <RecordsList
          items={departments.map((d) => `${d.name} \u00B7 ${d.employees} employees \u00B7 ${d.manager} \u00B7 ${d.status}`)}
        />
      </Panel>

      {showForm && (
        <FormModal
          title="Add department"
          fields={fields}
          submitLabel="Add department"
          onSubmit={handleAdd}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
