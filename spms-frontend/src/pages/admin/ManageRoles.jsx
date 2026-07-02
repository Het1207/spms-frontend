import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, EditButton, DeleteButton, FormField, TextInput, TextArea } from '../../components/ui';
import DataTable from '../../components/DataTable';
import { Modal, ConfirmDeleteDialog } from '../../components/Modal';
import { roleService } from '../../services/roleService';

export default function ManageRoles() {
  const [roles, setRoles]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [editRole, setEditRole]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const [saving, setSaving]         = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const load = async () => {
    setLoading(true);
    try { setRoles(await roleService.getAll()); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditRole(null); reset({ roleName: '', description: '' }); setModalOpen(true); };
  const openEdit = (role) => { setEditRole(role); reset(role); setModalOpen(true); };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editRole) {
        await roleService.update(editRole.roleId, data);
        toast.success('Role updated successfully!');
      } else {
        await roleService.create(data);
        toast.success('Role created successfully!');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message ?? 'Failed to save role');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await roleService.delete(deleteTarget.roleId);
      toast.success('Role deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message ?? 'Failed to delete');
    } finally { setDeleting(false); }
  };

  const columns = [
    { key: 'roleId',      label: '#',           width: 60, sortable: true },
    { key: 'roleName',    label: 'Role Name',    sortable: true,
      render: (v) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Shield size={14} className="text-indigo-600" />
          </div>
          <span className="font-medium text-gray-800">{v}</span>
        </div>
      )
    },
    { key: 'description', label: 'Description',
      render: (v) => <span className="text-gray-500 text-xs">{v ?? '—'}</span>
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Manage Roles"
        breadcrumbs={['Home', 'Administration', 'Roles']}
        action={
          <button onClick={openAdd} className="btn-primary">
            <Plus size={16} /> Add Role
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={roles}
        searchKeys={['roleName', 'description']}
        loading={loading}
        emptyMessage="No roles found."
        actions={(row) => (
          <>
            <EditButton onClick={() => openEdit(row)} />
            <DeleteButton onClick={() => setDeleteTarget(row)} />
          </>
        )}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRole ? 'Edit Role' : 'Add New Role'}
        size="sm"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Role Name" required error={errors.roleName?.message}>
            <TextInput
              register={register}
              name="roleName"
              placeholder="e.g. Moderator"
              error={errors.roleName}
              {...register('roleName', { required: 'Role name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
            />
          </FormField>
          <FormField label="Description" error={errors.description?.message}>
            <TextArea
              register={register}
              name="description"
              placeholder="Brief description of this role's permissions…"
              rows={3}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editRole ? 'Update Role' : 'Create Role'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDeleteDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.roleName}
        loading={deleting}
      />
    </div>
  );
}
