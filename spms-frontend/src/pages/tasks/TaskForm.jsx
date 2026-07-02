import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { PageHeader, FormField, TextInput, TextArea, DateInput } from '../../components/ui';
import { taskService } from '../../services/taskService';
import { mockStatuses, mockPriorities, mockProjects, mockUsers } from '../../data/mockData';

const PROJECT_OPTIONS  = mockProjects.filter(p => !p.isDeleted).map(p => ({ value: p.projectId, label: p.projectTitle }));
const STATUS_OPTIONS   = mockStatuses.map(s => ({ value: s.statusId, label: s.statusName }));
const PRIORITY_OPTIONS = mockPriorities.map(p => ({ value: p.priorityId, label: p.priorityName }));
const STUDENT_OPTIONS  = mockUsers.filter(u => u.role === 'Student' && !u.isDeleted).map(u => ({ value: u.userId, label: u.fullName }));

export default function TaskForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (isEdit) {
      taskService.getById(parseInt(id)).then((t) => {
        if (t) reset({
          taskTitle: t.taskTitle,
          taskDescription: t.taskDescription,
          allocationId: t.allocationId,
          taskStatus: t.taskStatus,
          priorityId: t.priorityId,
          assignedScore: t.assignedScore,
          startDate: t.startDate ? format(new Date(t.startDate), 'yyyy-MM-dd') : '',
          dueDate: t.dueDate ? format(new Date(t.dueDate), 'yyyy-MM-dd') : '',
          studentId: STUDENT_OPTIONS.find(s => s.label === t.studentName)?.value ?? '',
        });
      });
    }
  }, [id]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const project  = mockProjects.find(p => p.projectId === parseInt(data.allocationId));
      const priority = mockPriorities.find(p => p.priorityId === parseInt(data.priorityId));
      const status   = mockStatuses.find(s => s.statusId === parseInt(data.taskStatus));
      const student  = mockUsers.find(u => u.userId === parseInt(data.studentId));
      const payload = {
        ...data,
        allocationId:  parseInt(data.allocationId),
        taskStatus:    parseInt(data.taskStatus),
        priorityId:    parseInt(data.priorityId),
        assignedScore: parseFloat(data.assignedScore),
        projectTitle:  project?.projectTitle,
        priorityName:  priority?.priorityName,
        priorityCssClass: priority?.priorityCssClass,
        statusName:    status?.statusName,
        statusCssClass: status?.statusCssClass,
        studentName:   student?.fullName,
      };
      if (isEdit) {
        await taskService.update(parseInt(id), payload);
        toast.success('Task updated!');
      } else {
        await taskService.create(payload);
        toast.success('Task created!');
      }
      navigate('/tasks');
    } catch (err) {
      toast.error(err.message ?? 'Save failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={isEdit ? 'Edit Task' : 'New Task'}
        breadcrumbs={['Home', 'Tasks', isEdit ? 'Edit' : 'New']}
      />

      <div className="card p-6 max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FormField label="Task Title" required error={errors.taskTitle?.message}>
            <TextInput
              placeholder="e.g. Dataset Collection & Preprocessing"
              error={errors.taskTitle}
              {...register('taskTitle', { required: 'Task title is required' })}
            />
          </FormField>

          <FormField label="Description">
            <TextArea rows={3} placeholder="Describe the task objectives and deliverables…" {...register('taskDescription')} />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Project" required error={errors.allocationId?.message}>
              <select className={`input-field ${errors.allocationId ? 'border-red-400' : ''}`}
                {...register('allocationId', { required: 'Project is required' })}>
                <option value="">Select project…</option>
                {PROJECT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>

            <FormField label="Assigned Student" required error={errors.studentId?.message}>
              <select className={`input-field ${errors.studentId ? 'border-red-400' : ''}`}
                {...register('studentId', { required: 'Student is required' })}>
                <option value="">Select student…</option>
                {STUDENT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>

            <FormField label="Priority" required error={errors.priorityId?.message}>
              <select className={`input-field ${errors.priorityId ? 'border-red-400' : ''}`}
                {...register('priorityId', { required: 'Priority is required' })}>
                <option value="">Select priority…</option>
                {PRIORITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>

            <FormField label="Status" required error={errors.taskStatus?.message}>
              <select className={`input-field ${errors.taskStatus ? 'border-red-400' : ''}`}
                {...register('taskStatus', { required: 'Status is required' })}>
                <option value="">Select status…</option>
                {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>

            <FormField label="Assigned Score" required error={errors.assignedScore?.message}>
              <TextInput
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 20.00"
                error={errors.assignedScore}
                {...register('assignedScore', { required: 'Score is required', min: { value: 0, message: 'Must be ≥ 0' } })}
              />
            </FormField>

            <div /> {/* spacer */}

            <FormField label="Start Date">
              <DateInput {...register('startDate')} />
            </FormField>

            <FormField label="Due Date">
              <DateInput {...register('dueDate')} />
            </FormField>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} /> Back
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
