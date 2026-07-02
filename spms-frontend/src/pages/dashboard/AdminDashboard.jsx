import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, GraduationCap, BookOpen, FolderKanban, CheckSquare,
  TrendingUp, Clock, AlertTriangle,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import StatCard from '../../components/StatCard';
import { PageHeader, ProgressBar } from '../../components/ui';
import { mockProjects, mockTasks, mockUsers, mockStatuses } from '../../data/mockData';

const DONUT_COLORS = ['#94a3b8', '#3b82f6', '#22c55e', '#ef4444'];
const BAR_COLORS   = ['#94a3b8', '#f59e0b', '#f97316', '#ef4444'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats]   = useState(null);
  const [charts, setCharts] = useState(null);

  useEffect(() => {
    const activeProjects = mockProjects.filter(p => !p.isDeleted);
    const activeTasks    = mockTasks.filter(t => !t.isDeleted);
    const activeUsers    = mockUsers.filter(u => !u.isDeleted);

    setStats({
      totalUsers:    activeUsers.length,
      totalStudents: activeUsers.filter(u => u.role === 'Student').length,
      totalFaculty:  activeUsers.filter(u => u.role === 'Faculty').length,
      totalProjects: activeProjects.length,
      totalTasks:    activeTasks.length,
    });

    // Project status distribution
    const statusCounts = {};
    activeProjects.forEach(p => {
      const s = mockStatuses.find(s => s.statusId === p.projectStatus);
      if (s) statusCounts[s.statusName] = (statusCounts[s.statusName] ?? 0) + 1;
    });

    // Task priority distribution
    const priorityMap = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Critical' };
    const priorityCounts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    activeTasks.forEach(t => {
      const p = priorityMap[t.priorityId];
      if (p) priorityCounts[p]++;
    });

    setCharts({
      statusData: Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
      priorityData: Object.entries(priorityCounts).map(([name, value]) => ({ name, value })),
    });
  }, []);

  if (!stats) return null;

  const recentProjects = mockProjects.filter(p => !p.isDeleted).slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Admin Dashboard"
        breadcrumbs={['Home', 'Dashboard']}
        action={
          <button onClick={() => navigate('/projects/new')} className="btn-primary">
            + New Project
          </button>
        }
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Users"    value={stats.totalUsers}    icon={Users}        color="indigo" trend={12}  trendLabel="vs last month" />
        <StatCard label="Students"       value={stats.totalStudents} icon={GraduationCap} color="blue"   trend={8}  />
        <StatCard label="Faculty"        value={stats.totalFaculty}  icon={BookOpen}     color="purple" trend={0}  />
        <StatCard label="Projects"       value={stats.totalProjects} icon={FolderKanban} color="green"  trend={15} />
        <StatCard label="Total Tasks"    value={stats.totalTasks}    icon={CheckSquare}  color="amber"  trend={5}  />
      </div>

      {/* Charts row */}
      {charts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Donut — project status */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Project Status Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={charts.statusData}
                  cx="50%" cy="50%"
                  innerRadius={60} outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {charts.statusData.map((_, i) => (
                    <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar — task priority */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Task Priority Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={charts.priorityData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {charts.priorityData.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Projects */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Recent Projects</h3>
          <button onClick={() => navigate('/projects')} className="text-sm text-primary-600 hover:underline font-medium">
            View all →
          </button>
        </div>
        <div className="space-y-3">
          {recentProjects.map((project) => (
            <div
              key={project.projectId}
              onClick={() => navigate(`/projects/${project.projectId}`)}
              className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="w-9 h-9 rounded-lg bg-primary-100 flex items-center justify-center shrink-0">
                <FolderKanban size={18} className="text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-primary-700 transition-colors">
                  {project.projectTitle}
                </p>
                <p className="text-xs text-gray-500">{project.studentName} · {project.facultyName}</p>
              </div>
              <div className="w-32 hidden sm:block">
                <ProgressBar value={project.progressPercentage} size="sm" />
              </div>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${project.statusCssClass}`}>
                {project.statusName}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
