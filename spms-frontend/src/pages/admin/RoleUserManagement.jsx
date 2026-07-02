import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, DeleteButton, FormField } from '../../components/ui';
import DataTable from '../../components/DataTable';
import { Modal, ConfirmDeleteDialog } from '../../components/Modal';
import { RoleBadge } from '../../components/Badges';
import { mockUserRoles, mockRoles, mockUsers } from '../../data/mockData';

let userRolesStore = [...mockUserRoles];

export default function RoleUserManagement() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [modalOpen, setModalOpen]     = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving]           = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const load = () => setAssignments([...userRolesStore]);

  useEffect(() => { load(); }, []);

  const openAdd = () => { reset({}); setModalOpen(true); };

  const onSubmit = async ({ userId, roleId }) => {
    setSaving(true);
    try {
      const userIdNum = parseInt(userId);
      const roleIdNum = parseInt(roleId);
      const duplicate = userRolesStore.some(a => a.userId === userIdNum && a.roleId === roleIdNum);
      if (duplicate) { toast.error('This user-role assignment already exists!'); setSaving(false); return; }

      const user = mockUsers.find(u => u.userId === userIdNum);
      const role = mockRoles.find(r => r.roleId === roleIdNum);
      userRolesStore.push({ rolePermissionId: Date.now(), userId: userIdNum, roleId: roleIdNum, userName: user?.fullName, roleName: role?.roleName });
      toast.success('Role assigned successfully!');
      setModalOpen(false);
      load();
    } finally { setSaving(false); }
  };

  const handleDelete = () => {
    userRolesStore = userRolesStore.filter(a => a.rolePermissionId !== deleteTarget.rolePermissionId);
    toast.success('Assignment removed.');
    setDeleteTarget(null);
    load();
  };

  const columns = [
    { key: 'rolePermissionId', label: '#', width: 60, sortable: true },
    { key: 'userName', label: 'User', sortable: true,
      render: (v, row) => {
        const user = mockUsers.find(u => u.userId === row.userId);
        return (
          <div className="flex items-center gap-3">
            {user && <img src={user.profilePicturePath} alt={v} className="w-7 h-7 rounded-full" />}
            <span className="font-medium text-sm text-gray-800">{v}</span>
          </div>
        );
      }
    },
    { key: 'roleName', label: 'Assigned Role', sortable: true,
      render: (v) => <RoleBadge role={v} />
    },
  ];

  const userOptions   = mockUsers.filter(u => !u.isDeleted);
  const roleOptions   = mockRoles;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Role-User Assignments"
        breadcrumbs={['Home', 'Administration', 'Role Assignment']}
        action={
          <button onClick={openAdd} className="btn-primary">
            <Plus size={16} /> Assign Role
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={assignments}
        searchKeys={['userName', 'roleName']}
        loading={loading}
        emptyMessage="No role assignments found."
        actions={(row) => <DeleteButton onClick={() => setDeleteTarget(row)} />}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Assign Role to User" size="sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Select User" required error={errors.userId?.message}>
            <select className={`input-field ${errors.userId ? 'border-red-400' : ''}`}
              {...register('userId', { required: 'User is required' })}>
              <option value="">Choose user…</option>
              {userOptions.map(u => <option key={u.userId} value={u.userId}>{u.fullName} ({u.email})</option>)}
            </select>
          </FormField>
          <FormField label="Select Role" required error={errors.roleId?.message}>
            <select className={`input-field ${errors.roleId ? 'border-red-400' : ''}`}
              {...register('roleId', { required: 'Role is required' })}>
              <option value="">Choose role…</option>
              {roleOptions.map(r => <option key={r.roleId} value={r.roleId}>{r.roleName}</option>)}
            </select>
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Assign Role'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={`${deleteTarget?.roleName} for ${deleteTarget?.userName}`}
      />
    </div>
  );
}
