import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, CheckSquare, Clock, Users, TrendingUp } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { PageHeader, ProgressBar } from '../../components/ui';
import { StatusBadge } from '../../components/Badges';
import { useAuth } from '../../context/AuthContext';
import { getProjectsByFaculty, getTasksByProject, mockTasks, mockStatuses } from '../../data/mockData';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);

  useEffect(() => {
    const myProjects = getProjectsByFaculty(user.userId);
    setProjects(myProjects);

    // Tasks that need faculty review (completed but no earned score)
    const allTasks = myProjects.flatMap(p => getTasksByProject(p.projectId));
    const pending = allTasks.filter(t => t.taskStatus === 3 && t.earnedScore === null);
    setPendingTasks(pending);
  }, [user.userId]);

  const completedProjects  = projects.filter(p => p.projectStatus === 3).length;
  const inProgressProjects = projects.filter(p => p.projectStatus === 2).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Welcome, ${user.fullName.split(' ')[0]} 👋`}
        breadcrumbs={['Home', 'Dashboard']}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="My Projects"         value={projects.length}      icon={FolderKanban} color="indigo" />
        <StatCard label="In Progress"         value={inProgressProjects}   icon={TrendingUp}   color="blue" />
        <StatCard label="Completed Projects"  value={completedProjects}    icon={CheckSquare}  color="green" />
        <StatCard label="Pending Reviews"     value={pendingTasks.length}  icon={Clock}        color="amber" subtitle="Tasks awaiting score" />
      </div>

      {/* Projects overview */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">My Supervised Projects</h3>
          <button onClick={() => navigate('/projects')} className="text-sm text-primary-600 hover:underline font-medium">
            View all →
          </button>
        </div>
        <div className="space-y-3">
          {projects.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No projects assigned yet.</p>
          ) : (
            projects.map((project) => (
              <div
                key={project.projectId}
                onClick={() => navigate(`/projects/${project.projectId}`)}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors group border border-gray-100"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center shrink-0">
                  <FolderKanban size={18} className="text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 group-hover:text-primary-700 transition-colors truncate">
                    {project.projectTitle}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Users size={11} />
                      {project.studentName}
                    </p>
                    <StatusBadge statusName={project.statusName} cssClass={project.statusCssClass} />
                  </div>
                </div>
                <div className="w-36 hidden sm:block">
                  <ProgressBar value={project.progressPercentage} />
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-xs text-gray-500">Tasks</p>
                  <p className="text-sm font-semibold text-gray-700">{project.completedTasks}/{project.totalTasks}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pending review tasks */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title flex items-center gap-2">
            Pending Task Reviews
            {pendingTasks.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center">
                {pendingTasks.length}
              </span>
            )}
          </h3>
          <button onClick={() => navigate('/scores')} className="text-sm text-primary-600 hover:underline font-medium">
            Review Scores →
          </button>
        </div>
        {pendingTasks.length === 0 ? (
          <div className="text-center py-6">
            <CheckSquare size={32} className="text-green-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500 font-medium">All tasks reviewed! 🎉</p>
          </div>
        ) : (
          <div className="space-y-2">
            {pendingTasks.map((task) => (
              <div
                key={task.taskId}
                onClick={() => navigate('/scores')}
                className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100 hover:border-amber-300 cursor-pointer transition-colors"
              >
                <Clock size={15} className="text-amber-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{task.taskTitle}</p>
                  <p className="text-xs text-gray-500">{task.projectTitle} · {task.studentName}</p>
                </div>
                <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
                  Awaiting Score
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
