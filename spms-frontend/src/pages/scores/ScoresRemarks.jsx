import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Star, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, FormField, TextArea } from '../../components/ui';
import { StatusBadge, PriorityBadge } from '../../components/Badges';
import { taskService } from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import { getTasksByStudent, mockProjects } from '../../data/mockData';

function getTasksForFaculty(facultyId) {
  const facultyProjects = mockProjects.filter(p => p.facultyId === facultyId);
  const projectIds = facultyProjects.map(p => p.projectId);
  return taskService.getAll ? null : null; // fetched below
}

export default function ScoresRemarks() {
  const { role, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const allTasks = await taskService.getAll();
        let filtered;
        if (role === 'Student') {
          filtered = await taskService.getByStudent(user.userId);
        } else if (role === 'Faculty') {
          const myProjectIds = mockProjects.filter(p => p.facultyId === user.userId).map(p => p.projectId);
          filtered = allTasks.filter(t => myProjectIds.includes(t.allocationId));
        } else {
          filtered = allTasks;
        }
        setTasks(filtered);
      } finally { setLoading(false); }
    };
    load();
  }, [role, user]);

  const handleSaveScore = async (task, data) => {
    setSavingId(task.taskId);
    try {
      const updated = await taskService.updateScore(task.taskId, {
        earnedScore: parseFloat(data.earnedScore),
        facultyRemarks: data.facultyRemarks,
      });
      setTasks(prev => prev.map(t => t.taskId === task.taskId ? { ...t, ...updated } : t));
      toast.success('Score saved!');
    } catch (err) {
      toast.error(err.message ?? 'Failed to save');
    } finally { setSavingId(null); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Scores & Remarks"
        breadcrumbs={['Home', 'Scores & Remarks']}
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="card p-10 text-center">
          <Star size={36} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No tasks to review.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <ScoreCard
              key={task.taskId}
              task={task}
              role={role}
              onSave={handleSaveScore}
              saving={savingId === task.taskId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ScoreCard({ task, role, onSave, saving }) {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      earnedScore: task.earnedScore ?? '',
      facultyRemarks: task.facultyRemarks ?? '',
    }
  });

  return (
    <div className="card p-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">{task.taskTitle}</h3>
          <p className="text-sm text-gray-500">{task.projectTitle} · {task.studentName}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <PriorityBadge priorityName={task.priorityName} cssClass={task.priorityCssClass} />
          <StatusBadge statusName={task.statusName} cssClass={task.statusCssClass} />
        </div>
      </div>

      {/* Score display */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-400 mb-0.5">Assigned</p>
          <p className="text-xl font-bold text-gray-800">{task.assignedScore}</p>
        </div>
        <div className={`rounded-lg p-3 text-center ${task.earnedScore !== null ? 'bg-green-50' : 'bg-amber-50'}`}>
          <p className="text-xs text-gray-400 mb-0.5">Earned</p>
          <p className={`text-xl font-bold ${task.earnedScore !== null ? 'text-green-700' : 'text-amber-600'}`}>
            {task.earnedScore ?? '—'}
          </p>
        </div>
        {task.assignedScore && task.earnedScore !== null && (
          <div className="bg-indigo-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-400 mb-0.5">Score %</p>
            <p className="text-xl font-bold text-indigo-700">
              {((task.earnedScore / task.assignedScore) * 100).toFixed(0)}%
            </p>
          </div>
        )}
      </div>

      {/* Student remarks (read-only for faculty) */}
      {task.studentRemarks && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4">
          <p className="text-xs font-semibold text-blue-700 mb-1">Student's Remarks</p>
          <p className="text-sm text-gray-700">{task.studentRemarks}</p>
        </div>
      )}

      {/* Faculty edit form */}
      {role !== 'Student' ? (
        <form onSubmit={handleSubmit((data) => onSave(task, data))} className="space-y-3 border-t border-gray-100 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Earned Score" hint={`Max: ${task.assignedScore}`}>
              <input
                type="number"
                step="0.01"
                min="0"
                max={task.assignedScore}
                className="input-field"
                {...register('earnedScore')}
              />
            </FormField>
            <FormField label="Faculty Remarks">
              <textarea
                rows={2}
                className="input-field resize-none"
                placeholder="Provide feedback on this task…"
                {...register('facultyRemarks')}
              />
            </FormField>
          </div>
          <button type="submit" className="btn-primary text-xs" disabled={saving}>
            <Save size={14} />
            {saving ? 'Saving…' : 'Save Score & Remarks'}
          </button>
        </form>
      ) : (
        // Student — read-only faculty remarks
        <div className="border-t border-gray-100 pt-4">
          <div className="bg-purple-50 border border-purple-100 rounded-lg p-3">
            <p className="text-xs font-semibold text-purple-700 mb-1">Faculty Remarks</p>
            <p className="text-sm text-gray-700">{task.facultyRemarks ?? 'No remarks yet.'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
