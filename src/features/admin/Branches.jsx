import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Panel from '../../components/ui/Panel';
import RecordsList from '../../components/ui/RecordsList';
import { getBranches } from '../../services/branchService';

export default function Branches() {
  const [branches, setBranches] = useState([]);

  useEffect(() => {
    getBranches().then(setBranches);
  }, []);

  const cities = new Set(branches.map((b) => b.city)).size;
  const employees = branches.reduce((sum, b) => sum + b.employees, 0);
  const needsReview = branches.filter((b) => b.status === 'Needs review').length;
  const featured = branches.slice(0, 2);
  const directory = branches.slice(2);

  return (
    <div className="page">
      <PageHeader
        eyebrow="Admin workspace"
        title="Branches"
        subtitle="Keep locations and branch details up to date."
        actionLabel="Add branch"
      />

      <div className="stats-grid">
        <StatCard label="Branches" value={branches.length} hint={`${cities} cities`} icon={'\u25F7'} tone="teal" />
        <StatCard label="Employees" value={employees} hint="Assigned to locations" icon={'\u2713'} tone="green" />
        <StatCard label="Needs review" value={needsReview} hint="Update location hours" icon={'\u2727'} tone="pink" />
      </div>

      <div className="panels-grid">
        {featured.map((b) => (
          <Panel key={b.id} title={b.name} subtitle={`${b.area} \u00B7 ${b.employees} employees`}>
            <RecordsList items={[`${b.hours} \u00B7 ${b.departments} departments`]} />
          </Panel>
        ))}
      </div>

      <Panel title="Branch directory">
        <RecordsList
          items={directory.map((b) => `${b.name} \u00B7 ${b.area} \u00B7 ${b.employees} employees \u00B7 ${b.status}`)}
        />
      </Panel>
    </div>
  );
}
