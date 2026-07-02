import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FolderKanban, User, GraduationCap, Calendar, CheckSquare, Pencil } from 'lucide-react';
import { format } from 'date-fns';
import { PageHeader, ProgressBar } from '../../components/ui';
import { StatusBadge, PriorityBadge } from '../../components/Badges';
import { projectService } from '../../services/projectService';
import { getTasksByProject } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const p = await projectService.getById(parseInt(id));
      setProject(p);
      if (p) setTasks(getTasksByProject(p.projectId));
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!project) return <div className="card p-8 text-center text-gray-500">Project not found.</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={project.projectTitle}
        breadcrumbs={['Home', 'Projects', project.projectTitle]}
        action={
          <div className="flex gap-2">
            <button onClick={() => navigate(-1)} className="btn-secondary">
              <ArrowLeft size={16} /> Back
            </button>
            {role !== 'Student' && (
              <button onClick={() => navigate(`/projects/${id}/edit`)} className="btn-primary">
                <Pencil size={16} /> Edit
              </button>
            )}
          </div>
        }
      />

      {/* Overview card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center shrink-0">
              <FolderKanban size={24} className="text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{project.projectTitle}</h2>
              <p className="text-sm text-gray-500 mt-1 max-w-lg">{project.description}</p>
            </div>
          </div>
          <StatusBadge statusName={project.statusName} cssClass={project.statusCssClass} />
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
            <GraduationCap size={18} className="text-primary-500" />
            <div>
              <p className="text-xs text-gray-400">Student</p>
              <p className="text-sm font-semibold text-gray-700">{project.studentName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
            <User size={18} className="text-purple-500" />
            <div>
              <p className="text-xs text-gray-400">Faculty</p>
              <p className="text-sm font-semibold text-gray-700">{project.facultyName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
            <Calendar size={18} className="text-blue-500" />
            <div>
              <p className="text-xs text-gray-400">Start Date</p>
              <p className="text-sm font-semibold text-gray-700">{format(new Date(project.startDate), 'dd MMM yyyy')}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
            <Calendar size={18} className="text-red-400" />
            <div>
              <p className="text-xs text-gray-400">End Date</p>
              <p className="text-sm font-semibold text-gray-700">{format(new Date(project.endDate), 'dd MMM yyyy')}</p>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">Project Progress</span>
            <span className="text-sm font-bold text-primary-600">{project.progressPercentage.toFixed(1)}%</span>
          </div>
          <ProgressBar value={project.progressPercentage} size="lg" showLabel={false} />
          <p className="text-xs text-gray-400 mt-1">{project.completedTasks} of {project.totalTasks} tasks completed</p>
        </div>
      </div>

      {/* Linked Tasks */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Linked Tasks ({tasks.length})</h3>
          {role !== 'Student' && (
            <button onClick={() => navigate('/tasks/new')} className="btn-primary text-xs py-1.5">
              + Add Task
            </button>
          )}
        </div>
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No tasks linked yet.</p>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.taskId}
                onClick={() => navigate(`/tasks/${task.taskId}`)}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors border border-gray-100"
              >
                <CheckSquare size={15} className="text-gray-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{task.taskTitle}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <PriorityBadge priorityName={task.priorityName} cssClass={task.priorityCssClass} />
                    <span className="text-xs text-gray-400">Due: {task.dueDate ? format(new Date(task.dueDate), 'dd MMM yyyy') : '—'}</span>
                  </div>
                </div>
                <StatusBadge statusName={task.statusName} cssClass={task.statusCssClass} />
                <div className="w-24 hidden sm:block">
                  <ProgressBar value={task.progressPercentage} size="sm" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
