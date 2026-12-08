import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Panel from '../../components/ui/Panel';
import RecordsList from '../../components/ui/RecordsList';
import BarChart from '../../components/ui/BarChart';
import { getAdminDashboard } from '../../services/adminDashboardService';

export default function OwnerDashboard() {
  const [d, setD] = useState(null);

  useEffect(() => {
    getAdminDashboard().then(setD);
  }, []);

  if (!d) return <div className="page">Loading...</div>;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Admin workspace"
        title="Admin Dashboard"
        subtitle={'Manage the organization\u2019s workforce setup and access.'}
        actionLabel="Manage workspace"
      />

      <div className="stats-grid">
        <StatCard label="Employees" value={d.stats.employees} hint={`Across ${d.stats.branches} branches`} icon={'\u25F7'} tone="teal" />
        <StatCard label="Departments" value={d.stats.departments} hint={`${d.stats.units} business units`} icon={'\u2713'} tone="green" />
        <StatCard label="Active shifts" value={d.stats.activeShifts} hint="Across all branches" icon={'\u2727'} tone="pink" />
        <StatCard label="Workspace health" value={d.stats.health} hint="No service issues" icon={'\u25C9'} tone="green" />
      </div>

      <div className="panels-grid">
        <Panel title="Organization activity">
          <div className="chart-wrap"><BarChart data={d.activity} /></div>
        </Panel>
        <Panel title="Admin tasks">
          <RecordsList items={d.tasks} />
        </Panel>
      </div>

      <Panel title="Organization overview">
        <RecordsList items={d.overview} />
      </Panel>
    </div>
  );
}
