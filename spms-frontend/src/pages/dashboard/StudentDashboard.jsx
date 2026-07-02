import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, CheckSquare, Star, Clock, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import StatCard from '../../components/StatCard';
import { PageHeader, ProgressBar } from '../../components/ui';
import { StatusBadge, PriorityBadge } from '../../components/Badges';
import { useAuth } from '../../context/AuthContext';
import { getProjectsByStudent, getTasksByStudent } from '../../data/mockData';
import { format } from 'date-fns';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const myProjects = getProjectsByStudent(user.userId);
    if (myProjects.length > 0) setProject(myProjects[0]);
    const myTasks = getTasksByStudent(user.userId);
    setTasks(myTasks);
  }, [user.userId]);

  const completedTasks = tasks.filter(t => t.taskStatus === 3).length;
  const pendingTasks   = tasks.filter(t => t.taskStatus !== 3).length;
  const totalEarned    = tasks.reduce((s, t) => s + (t.earnedScore ?? 0), 0);
  const totalAssigned  = tasks.reduce((s, t) => s + (t.assignedScore ?? 0), 0);

  const pieData = [
    { name: 'Completed', value: completedTasks },
    { name: 'Pending',   value: pendingTasks },
  ];

  const upcomingTasks = tasks
    .filter(t => t.taskStatus !== 3 && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`My Dashboard — ${user.fullName.split(' ')[0]} 🎓`}
        breadcrumbs={['Home', 'Dashboard']}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Tasks"     value={tasks.length}     icon={CheckSquare} color="indigo" />
        <StatCard label="Completed"       value={completedTasks}   icon={TrendingUp}  color="green" />
        <StatCard label="Pending"         value={pendingTasks}     icon={Clock}       color="amber" />
        <StatCard label="My Score"        value={`${totalEarned}/${totalAssigned}`} icon={Star} color="purple" subtitle="Earned / Assigned" />
      </div>

      {/* Project card + Progress ring */}
      {project ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Project info */}
          <div className="lg:col-span-2 card p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="section-title">{project.projectTitle}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{project.description}</p>
              </div>
              <StatusBadge statusName={project.statusName} cssClass={project.statusCssClass} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <p className="text-xs text-gray-400 font-medium">Supervisor</p>
                <p className="text-gray-700 font-semibold">{project.facultyName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Start Date</p>
                <p className="text-gray-700 font-semibold">{format(new Date(project.startDate), 'dd MMM yyyy')}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">End Date</p>
                <p className="text-gray-700 font-semibold">{format(new Date(project.endDate), 'dd MMM yyyy')}</p>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-xs font-medium text-gray-600">Overall Progress</span>
                <span className="text-xs font-bold text-primary-600">{project.progressPercentage.toFixed(0)}%</span>
              </div>
              <ProgressBar value={project.progressPercentage} size="lg" showLabel={false} />
            </div>
            <button
              onClick={() => navigate(`/projects/${project.projectId}`)}
              className="btn-secondary text-xs"
            >
              View Project Details →
            </button>
          </div>

          {/* Task pie chart */}
          <div className="card p-5 flex flex-col items-center justify-center">
            <h3 className="section-title mb-2">Task Progress</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  <Cell fill="#22c55e" />
                  <Cell fill="#f59e0b" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-6 mt-2">
              <div className="text-center">
                <p className="text-lg font-bold text-green-600">{completedTasks}</p>
                <p className="text-xs text-gray-500">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-amber-500">{pendingTasks}</p>
                <p className="text-xs text-gray-500">Pending</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <FolderKanban size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No project assigned yet. Contact your supervisor.</p>
        </div>
      )}

      {/* Upcoming tasks */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Upcoming Tasks</h3>
          <button onClick={() => navigate('/tasks')} className="text-sm text-primary-600 hover:underline font-medium">
            View all →
          </button>
        </div>
        {upcomingTasks.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No pending tasks 🎉</p>
        ) : (
          <div className="space-y-2">
            {upcomingTasks.map((task) => {
              const due    = new Date(task.dueDate);
              const isOverdue = due < new Date() && task.taskStatus !== 3;
              return (
                <div
                  key={task.taskId}
                  onClick={() => navigate(`/tasks/${task.taskId}`)}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors border ${
                    isOverdue ? 'bg-red-50 border-red-100 hover:border-red-200' : 'bg-gray-50 border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <CheckSquare size={15} className={isOverdue ? 'text-red-500' : 'text-gray-400'} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{task.taskTitle}</p>
                    <PriorityBadge priorityName={task.priorityName} cssClass={task.priorityCssClass} />
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-xs font-semibold ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                      {isOverdue ? '⚠ Overdue' : format(due, 'dd MMM')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
