import { useEffect, useState } from 'react';
import StatCard from '../../components/ui/StatCard';
import Panel from '../../components/ui/Panel';
import BarChart from '../../components/ui/BarChart';
import DonutChart from '../../components/ui/DonutChart';
import { getHRDashboard } from '../../services/hrDashboardService';
import { getStoredUser } from '../../services/authService';

export default function HRDashboard() {
  const [d, setD] = useState(null);

  useEffect(() => {
    getHRDashboard().then(setD);
  }, []);

  if (!d) return <div className="page">Loading...</div>;

  const firstName = getStoredUser()?.name?.split(' ')[0] ?? d.firstName;

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{`Good morning, ${firstName} \u2726`}</h1>
          <p className="page-subtitle">{'Here\u2019s what\u2019s happening with your workforce today.'}</p>
        </div>
        <div className="date-chip">{today}</div>
      </div>

      <div className="stats-grid">
        <StatCard label="Present today" value={d.stats.present} hint={'\u2191 12% vs. last week'} icon={'\u2713'} tone="green" />
        <StatCard label="Currently working" value={d.stats.working} hint={`Across ${d.stats.branches} branches`} icon={'\u25F7'} tone="teal" />
        <StatCard label="On leave" value={d.stats.onLeave} hint={`${d.stats.pendingLeave} requests need review`} icon={'\u2727'} tone="pink" />
        <StatCard label="Attendance rate" value={d.stats.rate} hint={'\u2191 2.4% this month'} icon={'\u25C9'} tone="green" />
      </div>

      <div className="panels-grid-wide">
        <Panel title="Attendance overview" subtitle="Check-ins throughout the week">
          <div className="chart-wrap"><BarChart data={d.attendance} /></div>
          <div className="legend">
            <span><span className="dot" style={{ background: '#007ba7' }} />On time</span>
            <span><span className="dot" style={{ background: '#8fcde3' }} />Late arrivals</span>
          </div>
        </Panel>
        <Panel title="Workforce distribution" subtitle={'Today\u2019s employee status'}>
          <DonutChart segments={d.distribution} total={d.stats.present} caption="employees" />
        </Panel>
      </div>

      <div className="panels-grid-wide">
        <Panel title="Recent attendance" subtitle="Latest employee check-ins">
          <table className="data-table">
            <thead>
              <tr><th>EMPLOYEE</th><th>CHECK-IN</th><th>BRANCH</th><th>STATUS</th></tr>
            </thead>
            <tbody>
              {d.recent.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="emp-cell">
                      <span className="avatar-sm">{r.initials}</span>
                      <div>
                        <div className="emp-name">{r.name}</div>
                        <div className="emp-role">{r.role}</div>
                      </div>
                    </div>
                  </td>
                  <td>{r.checkIn}</td>
                  <td>{r.branch}</td>
                  <td><span className={`badge badge-${r.tone}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title={'\u2727 AI insights'} subtitle="Smart workforce alerts">
          {d.insights.map((i) => (
            <div className="insight" key={i.id}>
              <div className="insight-title"><span className="dot" style={{ background: '#ff2d95' }} />{i.title}</div>
              <div className="insight-text">{i.text}</div>
              <div className="insight-meta">{i.meta}</div>
            </div>
          ))}
          <button className="btn-outline">Review AI insights</button>
        </Panel>
      </div>
    </div>
  );
}
