import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';
import { PageHeader, EditButton, DeleteButton, ViewButton, ProgressBar } from '../../components/ui';
import DataTable from '../../components/DataTable';
import { ConfirmDeleteDialog } from '../../components/Modal';
import { StatusBadge, PriorityBadge } from '../../components/Badges';
import { taskService } from '../../services/taskService';
import { mockStatuses, mockPriorities } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function TaskList() {
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter]     = useState('');
  const [deleteTarget, setDeleteTarget]     = useState(null);
  const [deleting, setDeleting]             = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      let data;
      if (role === 'Student') data = await taskService.getByStudent(user.userId);
      else data = await taskService.getAll();
      setTasks(data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = tasks.filter(t =>
    (priorityFilter ? t.priorityId === parseInt(priorityFilter) : true) &&
    (statusFilter   ? t.taskStatus === parseInt(statusFilter) : true)
  );

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await taskService.delete(deleteTarget.taskId);
      toast.success('Task deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) { toast.error(err.message); } finally { setDeleting(false); }
  };

  const filterSlot = (
    <div className="flex gap-2">
      <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="input-field py-1.5 text-xs">
        <option value="">All Priorities</option>
        {mockPriorities.map(p => <option key={p.priorityId} value={p.priorityId}>{p.priorityName}</option>)}
      </select>
      <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input-field py-1.5 text-xs">
        <option value="">All Statuses</option>
        {mockStatuses.map(s => <option key={s.statusId} value={s.statusId}>{s.statusName}</option>)}
      </select>
    </div>
  );

  const columns = [
    { key: 'taskTitle', label: 'Task', sortable: true,
      render: (v, row) => (
        <div>
          <p className="font-semibold text-sm text-gray-800">{v}</p>
          <p className="text-xs text-gray-400">{row.projectTitle}</p>
        </div>
      )
    },
    { key: 'priorityName', label: 'Priority', sortable: true,
      render: (v, row) => <PriorityBadge priorityName={v} cssClass={row.priorityCssClass} />
    },
    { key: 'statusName', label: 'Status', sortable: true,
      render: (v, row) => <StatusBadge statusName={v} cssClass={row.statusCssClass} />
    },
    { key: 'studentName', label: 'Student',
      render: (v) => <span className="text-sm text-gray-600">{v}</span>
    },
    { key: 'dueDate', label: 'Due Date', sortable: true,
      render: (v) => {
        if (!v) return <span className="text-gray-400">—</span>;
        const isOverdue = new Date(v) < new Date();
        return (
          <span className={`text-sm font-medium ${isOverdue ? 'text-red-600' : 'text-gray-700'}`}>
            {format(new Date(v), 'dd MMM yyyy')}
          </span>
        );
      }
    },
    { key: 'progressPercentage', label: 'Progress',
      render: (v) => <div className="w-24"><ProgressBar value={v} size="sm" /></div>
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tasks"
        breadcrumbs={['Home', 'Tasks']}
        action={
          role !== 'Student' ? (
            <button onClick={() => navigate('/tasks/new')} className="btn-primary">
              <Plus size={16} /> New Task
            </button>
          ) : null
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        searchKeys={['taskTitle', 'projectTitle', 'studentName']}
        loading={loading}
        emptyMessage="No tasks found."
        filterSlot={filterSlot}
        actions={(row) => (
          <>
            <ViewButton onClick={() => navigate(`/tasks/${row.taskId}`)} />
            {role !== 'Student' && <EditButton onClick={() => navigate(`/tasks/${row.taskId}/edit`)} />}
            {role === 'Admin' && <DeleteButton onClick={() => setDeleteTarget(row)} />}
          </>
        )}
      />

      <ConfirmDeleteDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.taskTitle}
        loading={deleting}
      />
    </div>
  );
}
