import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, EditButton, DeleteButton, FormField, TextInput, SelectInput } from '../../components/ui';
import DataTable from '../../components/DataTable';
import { Modal, ConfirmDeleteDialog } from '../../components/Modal';
import { RoleBadge, ActiveBadge } from '../../components/Badges';
import { userService } from '../../services/userService';
import { mockRoles } from '../../data/mockData';

const ROLE_OPTIONS = mockRoles.map(r => ({ value: r.roleName, label: r.roleName }));

export default function ManageUsers() {
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [editUser, setEditUser]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const [saving, setSaving]         = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const load = async () => {
    setLoading(true);
    try { setUsers(await userService.getAll()); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filteredUsers = users.filter(u =>
    (roleFilter   ? u.role === roleFilter : true) &&
    (statusFilter ? String(u.isActive) === statusFilter : true)
  );

  const openAdd  = () => { setEditUser(null); reset({}); setModalOpen(true); };
  const openEdit = (u) => { setEditUser(u); reset({ ...u, password: '' }); setModalOpen(true); };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editUser) {
        await userService.update(editUser.userId, data);
        toast.success('User updated!');
      } else {
        await userService.create(data);
        toast.success('User created!');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message ?? 'Save failed');
    } finally { setSaving(false); }
  };

  const handleToggleStatus = async (user) => {
    try {
      await userService.toggleStatus(user.userId);
      toast.success(`${user.fullName} ${user.isActive ? 'deactivated' : 'activated'}`);
      await load();
    } catch (err) {
      toast.error(err.message ?? 'Failed');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userService.delete(deleteTarget.userId);
      toast.success('User deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message ?? 'Failed');
    } finally { setDeleting(false); }
  };

  const columns = [
    { key: 'fullName', label: 'User', sortable: true,
      render: (v, row) => (
        <div className="flex items-center gap-3">
          <img src={row.profilePicturePath} alt={v} className="w-8 h-8 rounded-full object-cover" />
          <div>
            <p className="font-semibold text-sm text-gray-800">{v}</p>
            <p className="text-xs text-gray-400">{row.email}</p>
          </div>
        </div>
      )
    },
    { key: 'mobileNumber', label: 'Mobile', render: (v) => <span className="text-sm text-gray-600">{v}</span> },
    { key: 'role',   label: 'Role',   sortable: true, render: (v) => <RoleBadge role={v} /> },
    { key: 'isActive', label: 'Status', sortable: true, render: (v) => <ActiveBadge isActive={v} /> },
  ];

  const filterSlot = (
    <div className="flex gap-2">
      <select
        value={roleFilter}
        onChange={e => setRoleFilter(e.target.value)}
        className="input-field py-1.5 text-xs pr-7"
      >
        <option value="">All Roles</option>
        {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <select
        value={statusFilter}
        onChange={e => setStatusFilter(e.target.value)}
        className="input-field py-1.5 text-xs pr-7"
      >
        <option value="">All Status</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </select>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Manage Users"
        breadcrumbs={['Home', 'Administration', 'Users']}
        action={
          <button onClick={openAdd} className="btn-primary">
            <Plus size={16} /> Add User
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={filteredUsers}
        searchKeys={['fullName', 'email', 'mobileNumber']}
        loading={loading}
        emptyMessage="No users found."
        filterSlot={filterSlot}
        actions={(row) => (
          <>
            <button
              onClick={() => handleToggleStatus(row)}
              title={row.isActive ? 'Deactivate' : 'Activate'}
              className={`p-1.5 rounded-md transition-colors ${row.isActive ? 'text-green-500 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`}
            >
              {row.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
            </button>
            <EditButton onClick={() => openEdit(row)} />
            <DeleteButton onClick={() => setDeleteTarget(row)} />
          </>
        )}
      />

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editUser ? 'Edit User' : 'Add New User'} size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Full Name" required error={errors.fullName?.message}>
              <TextInput
                placeholder="Full Name"
                error={errors.fullName}
                {...register('fullName', { required: 'Full name is required' })}
              />
            </FormField>
            <FormField label="Email" required error={errors.email?.message}>
              <TextInput
                type="email"
                placeholder="email@spms.edu"
                error={errors.email}
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
              />
            </FormField>
            <FormField label={editUser ? 'Password (leave blank to keep)' : 'Password'} required={!editUser} error={errors.password?.message}>
              <TextInput
                type="password"
                placeholder="Min 6 characters"
                error={errors.password}
                {...register('password', editUser ? {} : { required: 'Password required', minLength: { value: 6, message: 'Min 6 chars' } })}
              />
            </FormField>
            <FormField label="Mobile Number" required error={errors.mobileNumber?.message}>
              <TextInput
                placeholder="10-digit mobile"
                error={errors.mobileNumber}
                {...register('mobileNumber', { required: 'Mobile required', pattern: { value: /^\d{10}$/, message: '10 digits only' } })}
              />
            </FormField>
            <FormField label="Role" required error={errors.role?.message}>
              <select
                className={`input-field ${errors.role ? 'border-red-400' : ''}`}
                {...register('role', { required: 'Role is required' })}
              >
                <option value="">Select Role…</option>
                {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>
            <FormField label="Status">
              <select className="input-field" {...register('isActive')}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </FormField>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editUser ? 'Update User' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.fullName}
        loading={deleting}
      />
    </div>
  );
}
