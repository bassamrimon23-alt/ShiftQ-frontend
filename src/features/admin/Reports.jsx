import { useEffect, useState } from 'react';
import StatCard from '../../components/ui/StatCard';
import Panel from '../../components/ui/Panel';
import RecordsList from '../../components/ui/RecordsList';
import BarChart from '../../components/ui/BarChart';
import DonutChart from '../../components/ui/DonutChart';
import { getBranches } from '../../services/branchService';
import { getDepartments } from '../../services/departmentService';
import { getBranchReport, getDepartmentReport } from '../../services/reportService';

export default function Reports() {
  const [type, setType] = useState('branch');
  const [list, setList] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [report, setReport] = useState(null);

  // Load the branches or departments list when the type changes.
  useEffect(() => {
    const load = type === 'branch' ? getBranches : getDepartments;
    load().then((items) => {
      setList(items);
      if (items.length) setSelectedId(items[0].id);
    });
  }, [type]);

  // Load the report of the selected branch / department.
  useEffect(() => {
    if (selectedId === '') return;
    const load = type === 'branch' ? getBranchReport : getDepartmentReport;
    load(Number(selectedId)).then(setReport);
  }, [type, selectedId]);

  const changeType = (t) => {
    setType(t);
    setSelectedId('');
    setReport(null);
  };

  const s = report?.stats;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance reports</h1>
          <p className="page-subtitle">Attendance, late arrivals and absences by branch or department.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        <button
          className="btn-outline"
          style={{ fontWeight: type === 'branch' ? 700 : 400 }}
          onClick={() => changeType('branch')}
        >
          Branches
        </button>
        <button
          className="btn-outline"
          style={{ fontWeight: type === 'department' ? 700 : 400 }}
          onClick={() => changeType('department')}
        >
          Departments
        </button>
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
          {list.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </div>

      {!report ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard label="Attendance rate" value={`${s.rate}%`} hint={`${s.employees} employees`} icon={'\u25C9'} tone="green" />
            <StatCard label="On time" value={s.onTime} hint="Checked in on time" icon={'\u2713'} tone="teal" />
            <StatCard label="Late" value={s.late} hint="Late arrivals" icon={'\u25F7'} tone="pink" />
            <StatCard label="Absent" value={s.absent} hint={`${s.onLeave} on leave`} icon={'\u2727'} tone="pink" />
          </div>

          <div className="panels-grid-wide">
            <Panel title={`${report.name} \u00B7 weekly attendance`} subtitle="Check-ins throughout the week">
              <div className="chart-wrap"><BarChart data={report.weekly} /></div>
              <div className="legend">
                <span><span className="dot" style={{ background: '#007ba7' }} />On time</span>
                <span><span className="dot" style={{ background: '#8fcde3' }} />Late arrivals</span>
              </div>
            </Panel>
            <Panel title="Status distribution" subtitle="Employees by status">
              <DonutChart segments={report.distribution} total={s.employees} caption="employees" />
            </Panel>
          </div>

          <Panel title="Summary">
            <RecordsList
              items={[
                `Employees \u00B7 ${s.employees}`,
                `On time \u00B7 ${s.onTime}`,
                `Late \u00B7 ${s.late}`,
                `Absent \u00B7 ${s.absent}`,
                `On leave \u00B7 ${s.onLeave}`,
              ]}
            />
          </Panel>
        </>
      )}
    </div>
  );
}
