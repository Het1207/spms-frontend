import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Download, FileText, Filter } from 'lucide-react';
import { PageHeader, ProgressBar } from '../../components/ui';
import { StatusBadge } from '../../components/Badges';
import { mockProjects, mockTasks, mockUsers } from '../../data/mockData';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const TABS = ['Project Progress', 'Task Completion', 'Student Performance'];

export default function Reports() {
  const { role } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [dateFrom, setDateFrom]   = useState('');
  const [dateTo, setDateTo]       = useState('');

  const handleExport = (type) => {
    toast.success(`${type} export would download here (connect to .NET API to enable).`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Reports"
        breadcrumbs={['Home', 'Reports']}
        action={
          <div className="flex gap-2">
            <button onClick={() => handleExport('CSV')} className="btn-secondary text-xs">
              <Download size={14} /> Export CSV
            </button>
            <button onClick={() => handleExport('PDF')} className="btn-secondary text-xs">
              <FileText size={14} /> Export PDF
            </button>
          </div>
        }
      />

      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <Filter size={15} className="text-gray-400" />
        <span className="text-sm font-medium text-gray-600">Filter:</span>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">From</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input-field py-1.5 text-xs" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">To</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input-field py-1.5 text-xs" />
        </div>
        <button onClick={() => { setDateFrom(''); setDateTo(''); }} className="btn-secondary text-xs py-1.5">Reset</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === i
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 0 && <ProjectProgressReport />}
      {activeTab === 1 && <TaskCompletionReport />}
      {activeTab === 2 && <StudentPerformanceReport />}
    </div>
  );
}

function ProjectProgressReport() {
  const data = mockProjects
    .filter(p => !p.isDeleted)
    .map(p => ({ name: p.projectTitle.substring(0, 20) + '…', progress: p.progressPercentage }));

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="section-title mb-4">Project Progress Overview</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" />
            <YAxis tick={{ fontSize: 12 }} unit="%" domain={[0, 100]} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Bar dataKey="progress" radius={[6, 6, 0, 0]} fill="#6366f1" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100">
          <h3 className="section-title">Project Details</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {mockProjects.filter(p => !p.isDeleted).map(p => (
            <div key={p.projectId} className="flex items-center gap-4 px-5 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{p.projectTitle}</p>
                <p className="text-xs text-gray-500">{p.studentName} · {p.facultyName}</p>
              </div>
              <div className="w-36 hidden sm:block">
                <ProgressBar value={p.progressPercentage} size="sm" />
              </div>
              <StatusBadge statusName={p.statusName} cssClass={p.statusCssClass} />
              <span className="text-xs text-gray-500 w-20 text-right">{p.completedTasks}/{p.totalTasks} tasks</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TaskCompletionReport() {
  const statusGroups = { 'Not Started': 0, 'In Progress': 0, 'Completed': 0, 'Rejected': 0 };
  mockTasks.filter(t => !t.isDeleted).forEach(t => {
    if (statusGroups[t.statusName] !== undefined) statusGroups[t.statusName]++;
  });
  const data = Object.entries(statusGroups).map(([name, value]) => ({ name, value }));
  const COLORS = ['#94a3b8', '#3b82f6', '#22c55e', '#ef4444'];

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="section-title mb-4">Task Status Distribution</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {data.map((item, i) => (
            <div key={item.name} className="text-center p-4 rounded-xl" style={{ background: COLORS[i] + '1a' }}>
              <p className="text-3xl font-bold" style={{ color: COLORS[i] }}>{item.value}</p>
              <p className="text-xs text-gray-500 mt-1">{item.name}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {mockTasks.filter(t => !t.isDeleted).map(t => (
            <div key={t.taskId} className="flex items-center gap-4 p-3 rounded-lg bg-gray-50">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{t.taskTitle}</p>
                <p className="text-xs text-gray-500">{t.projectTitle} · {t.studentName}</p>
              </div>
              <StatusBadge statusName={t.statusName} cssClass={t.statusCssClass} />
              <div className="text-right hidden sm:block">
                <p className="text-xs text-gray-400">Score</p>
                <p className="text-sm font-bold text-gray-700">
                  {t.earnedScore ?? '—'}/{t.assignedScore}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StudentPerformanceReport() {
  const students = mockUsers.filter(u => u.role === 'Student' && !u.isDeleted);

  const studentStats = students.map(s => {
    const studentProjects = mockProjects.filter(p => p.studentId === s.userId && !p.isDeleted);
    const studentTasks    = mockTasks.filter(t => studentProjects.some(p => p.projectId === t.allocationId) && !t.isDeleted);
    const totalAssigned   = studentTasks.reduce((acc, t) => acc + (t.assignedScore ?? 0), 0);
    const totalEarned     = studentTasks.reduce((acc, t) => acc + (t.earnedScore ?? 0), 0);
    const completedTasks  = studentTasks.filter(t => t.taskStatus === 3).length;
    const scorePercent    = totalAssigned > 0 ? (totalEarned / totalAssigned) * 100 : 0;
    return { ...s, totalProjects: studentProjects.length, totalTasks: studentTasks.length, completedTasks, totalAssigned, totalEarned, scorePercent };
  });

  const chartData = studentStats.map(s => ({
    name: s.fullName.split(' ')[0],
    scorePercent: parseFloat(s.scorePercent.toFixed(1)),
    completedTasks: s.completedTasks,
  }));

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="section-title mb-4">Score Performance by Student</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} unit="%" domain={[0, 100]} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Bar dataKey="scorePercent" radius={[6, 6, 0, 0]} fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100"><h3 className="section-title">Student Performance Table</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {['Student', 'Projects', 'Tasks', 'Completed', 'Score %', 'Total Score'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {studentStats.map(s => (
                <tr key={s.userId} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <img src={s.profilePicturePath} alt={s.fullName} className="w-7 h-7 rounded-full" />
                      <span className="font-medium text-sm">{s.fullName}</span>
                    </div>
                  </td>
                  <td className="table-cell text-center">{s.totalProjects}</td>
                  <td className="table-cell text-center">{s.totalTasks}</td>
                  <td className="table-cell text-center">
                    <span className="text-green-600 font-semibold">{s.completedTasks}</span>/{s.totalTasks}
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="flex-1"><ProgressBar value={s.scorePercent} size="sm" /></div>
                    </div>
                  </td>
                  <td className="table-cell font-semibold text-sm">
                    {s.totalEarned.toFixed(1)}/{s.totalAssigned.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
