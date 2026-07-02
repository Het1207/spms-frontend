import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Camera, Save, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, FormField, TextInput } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { RoleBadge } from '../../components/Badges';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user?.profilePicturePath);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      mobileNumber: user?.mobileNumber ?? '',
    }
  });

  const onSubmit = async (data) => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600)); // simulate save
    updateProfile({ fullName: data.fullName, email: data.email });
    toast.success('Profile updated!');
    setSaving(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="My Profile" breadcrumbs={['Home', 'Profile']} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-4xl">
        {/* Avatar card */}
        <div className="card p-6 flex flex-col items-center gap-4 text-center">
          <div className="relative">
            <img
              src={avatarPreview}
              alt={user?.fullName}
              className="w-28 h-28 rounded-2xl object-cover ring-4 ring-primary-100 shadow-md"
            />
            <label
              htmlFor="avatar-upload"
              className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center cursor-pointer shadow-lg hover:bg-primary-700 transition-colors"
              title="Change photo"
            >
              <Camera size={15} className="text-white" />
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </label>
          </div>
          <div>
            <p className="text-base font-bold text-gray-900">{user?.fullName}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <div className="mt-2"><RoleBadge role={user?.role} /></div>
          </div>

          {/* Stats */}
          <div className="w-full border-t border-gray-100 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">User ID</span>
              <span className="font-semibold text-gray-700">#{user?.userId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Role</span>
              <span className="font-semibold text-gray-700">{user?.role}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Status</span>
              <span className="font-semibold text-green-600">Active</span>
            </div>
          </div>
        </div>

        {/* Edit form */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="section-title mb-5 flex items-center gap-2">
            <User size={18} /> Personal Information
          </h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Full Name" required error={errors.fullName?.message}>
              <TextInput
                placeholder="Your full name"
                error={errors.fullName}
                {...register('fullName', { required: 'Name is required' })}
              />
            </FormField>

            <FormField label="Email Address" required error={errors.email?.message}>
              <TextInput
                type="email"
                placeholder="your@email.com"
                error={errors.email}
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
              />
            </FormField>

            <FormField label="Mobile Number" error={errors.mobileNumber?.message}>
              <TextInput
                placeholder="10-digit mobile number"
                error={errors.mobileNumber}
                {...register('mobileNumber', { pattern: { value: /^\d{10}$/, message: '10 digits only' } })}
              />
            </FormField>

            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Change Password</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Current Password">
                  <TextInput type="password" placeholder="Current password" {...register('currentPassword')} />
                </FormField>
                <FormField label="New Password">
                  <TextInput type="password" placeholder="New password (min 6 chars)" {...register('newPassword', { minLength: { value: 6, message: 'Min 6 chars' } })} />
                </FormField>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
