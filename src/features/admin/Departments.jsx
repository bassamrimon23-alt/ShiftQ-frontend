import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Panel from '../../components/ui/Panel';
import RecordsList from '../../components/ui/RecordsList';
import { getDepartments } from '../../services/departmentService';

export default function Departments() {
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    getDepartments().then(setDepartments);
  }, []);

  const assigned = departments.reduce((sum, d) => sum + d.employees, 0);

  return (
    <div className="page">
      <PageHeader
        eyebrow="Admin workspace"
        title="Departments"
        subtitle="Organize teams and reporting relationships."
        actionLabel="Add department"
      />

      <div className="stats-grid">
        <StatCard label="Departments" value={12} hint="Across 4 business units" icon={'\u25F7'} tone="teal" />
        <StatCard label="Employees" value={assigned} hint="Assigned" icon={'\u2713'} tone="green" />
        <StatCard label="Unassigned" value={4} hint="Resolve assignments" icon={'\u2727'} tone="pink" />
      </div>

      <div className="panels-grid">
        <Panel title="Department overview" subtitle="Employees per department">
          <RecordsList items={departments.map((d) => `${d.name} \u00B7 ${d.employees} employees`)} />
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
    </div>
  );
}
