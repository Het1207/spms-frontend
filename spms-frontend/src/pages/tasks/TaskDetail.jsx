import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckSquare, Star, Calendar, MessageSquare, Pencil } from 'lucide-react';
import { format } from 'date-fns';
import { PageHeader, ProgressBar } from '../../components/ui';
import { StatusBadge, PriorityBadge } from '../../components/Badges';
import { taskService } from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const [task, setTask]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskService.getById(parseInt(id)).then(t => { setTask(t); setLoading(false); });
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!task) return <div className="card p-8 text-center text-gray-500">Task not found.</div>;

  const fmt = (d) => d ? format(new Date(d), 'dd MMM yyyy') : '—';

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={task.taskTitle}
        breadcrumbs={['Home', 'Tasks', task.taskTitle]}
        action={
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
            {role !== 'Student' && (
              <button className="btn-primary" onClick={() => navigate(`/tasks/${id}/edit`)}><Pencil size={16} /> Edit</button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <CheckSquare size={20} className="text-primary-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">{task.taskTitle}</h2>
                  <p className="text-sm text-gray-500">{task.projectTitle}</p>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap justify-end">
                <PriorityBadge priorityName={task.priorityName} cssClass={task.priorityCssClass} />
                <StatusBadge statusName={task.statusName} cssClass={task.statusCssClass} />
              </div>
            </div>

            {task.taskDescription && (
              <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 leading-relaxed">{task.taskDescription}</p>
            )}

            {/* Progress */}
            <div className="mt-4">
              <div className="flex justify-between mb-1.5">
                <span className="text-xs font-semibold text-gray-600">Task Progress</span>
                <span className="text-xs font-bold text-primary-600">{task.progressPercentage?.toFixed(0) ?? 0}%</span>
              </div>
              <ProgressBar value={task.progressPercentage ?? 0} size="lg" showLabel={false} />
            </div>
          </div>

          {/* Remarks */}
          <div className="card p-5">
            <h3 className="section-title mb-4 flex items-center gap-2"><MessageSquare size={16} /> Remarks</h3>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
                <p className="text-xs font-semibold text-purple-700 mb-1">Faculty Remarks</p>
                <p className="text-sm text-gray-700">{task.facultyRemarks ?? 'No remarks yet.'}</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                <p className="text-xs font-semibold text-blue-700 mb-1">Student Remarks</p>
                <p className="text-sm text-gray-700">{task.studentRemarks ?? 'No remarks submitted.'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Timeline */}
          <div className="card p-5">
            <h3 className="section-title mb-4 flex items-center gap-2"><Calendar size={16} /> Timeline</h3>
            <div className="space-y-3">
              {[
                { label: 'Start Date',     value: fmt(task.startDate),    color: 'text-blue-600' },
                { label: 'Due Date',       value: fmt(task.dueDate),      color: 'text-amber-600' },
                { label: 'Completed Date', value: fmt(task.completedDate),color: 'text-green-600' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <span className="text-xs text-gray-500">{item.label}</span>
                  <span className={`text-sm font-semibold ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Scores */}
          <div className="card p-5">
            <h3 className="section-title mb-4 flex items-center gap-2"><Star size={16} /> Scores</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">Assigned Score</span>
                <span className="text-base font-bold text-gray-800">{task.assignedScore ?? '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">Earned Score</span>
                <span className={`text-base font-bold ${task.earnedScore !== null ? 'text-green-600' : 'text-gray-400'}`}>
                  {task.earnedScore ?? 'Pending'}
                </span>
              </div>
              {task.assignedScore && task.earnedScore !== null && (
                <div className="pt-2 border-t border-gray-100">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-gray-500">Score %</span>
                    <span className="text-xs font-bold text-primary-600">
                      {((task.earnedScore / task.assignedScore) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <ProgressBar value={(task.earnedScore / task.assignedScore) * 100} size="sm" showLabel={false} />
                </div>
              )}
              {role !== 'Student' && (
                <button onClick={() => navigate('/scores')} className="btn-secondary w-full text-xs justify-center mt-2">
                  Update Score
                </button>
              )}
            </div>
          </div>

          {/* Assigned to */}
          <div className="card p-5">
            <h3 className="section-title mb-3">Assignment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Student</span><span className="font-semibold text-gray-700">{task.studentName}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
