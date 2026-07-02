import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';
import { PageHeader, EditButton, DeleteButton, ViewButton, ProgressBar } from '../../components/ui';
import DataTable from '../../components/DataTable';
import { ConfirmDeleteDialog } from '../../components/Modal';
import { StatusBadge } from '../../components/Badges';
import { projectService } from '../../services/projectService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { mockStatuses } from '../../data/mockData';

export default function ProjectList() {
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]         = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      let data;
      if (role === 'Faculty') data = await projectService.getByFaculty(user.userId);
      else data = await projectService.getAll();
      setProjects(data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = projects.filter(p =>
    statusFilter ? p.projectStatus === parseInt(statusFilter) : true
  );

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await projectService.delete(deleteTarget.projectId);
      toast.success('Project deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally { setDeleting(false); }
  };

  const filterSlot = (
    <select
      value={statusFilter}
      onChange={e => setStatusFilter(e.target.value)}
      className="input-field py-1.5 text-xs"
    >
      <option value="">All Statuses</option>
      {mockStatuses.map(s => <option key={s.statusId} value={s.statusId}>{s.statusName}</option>)}
    </select>
  );

  const columns = [
    { key: 'projectTitle', label: 'Project Title', sortable: true,
      render: (v, row) => (
        <div>
          <p className="font-semibold text-gray-800 text-sm">{v}</p>
          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{row.description}</p>
        </div>
      )
    },
    { key: 'statusName', label: 'Status', sortable: true,
      render: (v, row) => <StatusBadge statusName={v} cssClass={row.statusCssClass} />
    },
    { key: 'startDate', label: 'Start Date', sortable: true,
      render: (v) => <span className="text-sm text-gray-600">{format(new Date(v), 'dd MMM yyyy')}</span>
    },
    { key: 'endDate', label: 'End Date', sortable: true,
      render: (v) => <span className="text-sm text-gray-600">{format(new Date(v), 'dd MMM yyyy')}</span>
    },
    { key: 'studentName', label: 'Student', sortable: true,
      render: (v) => <span className="text-sm text-gray-700">{v}</span>
    },
    { key: 'facultyName', label: 'Faculty', sortable: true,
      render: (v) => <span className="text-sm text-gray-700">{v}</span>
    },
    { key: 'progressPercentage', label: 'Progress',
      render: (v, row) => (
        <div className="flex items-center gap-2 min-w-[120px]">
          <ProgressBar value={v} size="sm" />
          <span className="text-xs text-gray-500">{row.completedTasks}/{row.totalTasks} tasks</span>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Projects"
        breadcrumbs={['Home', 'Projects']}
        action={
          role !== 'Student' ? (
            <button onClick={() => navigate('/projects/new')} className="btn-primary">
              <Plus size={16} /> New Project
            </button>
          ) : null
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        searchKeys={['projectTitle', 'studentName', 'facultyName']}
        loading={loading}
        emptyMessage="No projects found."
        filterSlot={filterSlot}
        actions={(row) => (
          <>
            <ViewButton onClick={() => navigate(`/projects/${row.projectId}`)} />
            {role !== 'Student' && <EditButton onClick={() => navigate(`/projects/${row.projectId}/edit`)} />}
            {role === 'Admin' && <DeleteButton onClick={() => setDeleteTarget(row)} />}
          </>
        )}
      />

      <ConfirmDeleteDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.projectTitle}
        loading={deleting}
      />
    </div>
  );
}
