import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { PageHeader, FormField, TextInput, SelectInput, TextArea, DateInput } from '../../components/ui';
import { projectService } from '../../services/projectService';
import { mockStatuses, mockUsers } from '../../data/mockData';

const STUDENT_OPTIONS = mockUsers.filter(u => u.role === 'Student' && !u.isDeleted).map(u => ({ value: u.userId, label: u.fullName }));
const FACULTY_OPTIONS = mockUsers.filter(u => u.role === 'Faculty' && !u.isDeleted).map(u => ({ value: u.userId, label: u.fullName }));
const STATUS_OPTIONS  = mockStatuses.map(s => ({ value: s.statusId, label: s.statusName }));

export default function ProjectForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (isEdit) {
      projectService.getById(parseInt(id)).then((p) => {
        if (p) reset({
          projectTitle: p.projectTitle,
          description: p.description,
          studentId: p.studentId,
          facultyId: p.facultyId,
          projectStatus: p.projectStatus,
          startDate: format(new Date(p.startDate), 'yyyy-MM-dd'),
          endDate: format(new Date(p.endDate), 'yyyy-MM-dd'),
        });
      });
    }
  }, [id]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = {
        ...data,
        studentId: parseInt(data.studentId),
        facultyId: parseInt(data.facultyId),
        projectStatus: parseInt(data.projectStatus),
        studentName: STUDENT_OPTIONS.find(s => s.value === parseInt(data.studentId))?.label,
        facultyName: FACULTY_OPTIONS.find(f => f.value === parseInt(data.facultyId))?.label,
        statusName: STATUS_OPTIONS.find(s => s.value === parseInt(data.projectStatus))?.label,
        statusCssClass: mockStatuses.find(s => s.statusId === parseInt(data.projectStatus))?.statusCssClass,
      };
      if (isEdit) {
        await projectService.update(parseInt(id), payload);
        toast.success('Project updated!');
      } else {
        await projectService.create(payload);
        toast.success('Project created!');
      }
      navigate('/projects');
    } catch (err) {
      toast.error(err.message ?? 'Save failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={isEdit ? 'Edit Project' : 'New Project'}
        breadcrumbs={['Home', 'Projects', isEdit ? 'Edit' : 'New']}
      />

      <div className="card p-6 max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <FormField label="Project Title" required error={errors.projectTitle?.message}>
            <TextInput
              placeholder="e.g. AI-Powered Attendance System"
              error={errors.projectTitle}
              {...register('projectTitle', { required: 'Project title is required' })}
            />
          </FormField>

          <FormField label="Description" error={errors.description?.message}>
            <TextArea
              rows={4}
              placeholder="Brief description of the project objectives and scope…"
              {...register('description')}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Assigned Student" required error={errors.studentId?.message}>
              <select className={`input-field ${errors.studentId ? 'border-red-400' : ''}`}
                {...register('studentId', { required: 'Student is required' })}>
                <option value="">Select student…</option>
                {STUDENT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>

            <FormField label="Supervising Faculty" required error={errors.facultyId?.message}>
              <select className={`input-field ${errors.facultyId ? 'border-red-400' : ''}`}
                {...register('facultyId', { required: 'Faculty is required' })}>
                <option value="">Select faculty…</option>
                {FACULTY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>

            <FormField label="Start Date" required error={errors.startDate?.message}>
              <DateInput error={errors.startDate} {...register('startDate', { required: 'Start date required' })} />
            </FormField>

            <FormField label="End Date" required error={errors.endDate?.message}>
              <DateInput error={errors.endDate} {...register('endDate', { required: 'End date required' })} />
            </FormField>

            <FormField label="Project Status" required error={errors.projectStatus?.message}>
              <select className={`input-field ${errors.projectStatus ? 'border-red-400' : ''}`}
                {...register('projectStatus', { required: 'Status is required' })}>
                <option value="">Select status…</option>
                {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} /> Back
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
