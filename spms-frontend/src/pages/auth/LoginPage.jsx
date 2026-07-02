import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { GraduationCap, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const DEMO_CREDENTIALS = [
  { role: 'Admin',   email: 'admin@spms.edu',    password: 'Admin@123' },
  { role: 'Faculty', email: 'faculty1@spms.edu',  password: 'Faculty@123' },
  { role: 'Student', email: 'student1@spms.edu',  password: 'Student@123' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async ({ email, password, rememberMe }) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password, rememberMe);
      toast.success(`Welcome back, ${user.fullName}!`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (cred) => {
    setValue('email', cred.email);
    setValue('password', cred.password);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left gradient panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero flex-col justify-between p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <GraduationCap size={22} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">SPMS</span>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight text-balance">
              Student Project<br />Management System
            </h1>
            <p className="mt-4 text-indigo-200 text-base leading-relaxed max-w-sm">
              A unified platform for admins, faculty, and students to manage academic projects, tasks, and performance.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Projects', value: '50+' },
              { label: 'Students', value: '200+' },
              { label: 'Tasks Done', value: '1.2k+' },
            ].map((s) => (
              <div key={s.label} className="glass rounded-xl px-4 py-3 text-center">
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-indigo-300 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-indigo-400">© 2025 SPMS — Academic Project Platform</p>
      </div>

      {/* Right login card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-gray-50">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 justify-center mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
              <GraduationCap size={22} className="text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">SPMS</span>
          </div>

          <div className="card p-8 shadow-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Sign In</h2>
              <p className="text-sm text-gray-500 mt-1">Enter your credentials to access your dashboard</p>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    placeholder="you@spms.edu"
                    className={`input-field pl-9 ${errors.email ? 'border-red-400' : ''}`}
                    {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className={`input-field pl-9 pr-10 ${errors.password ? 'border-red-400' : ''}`}
                    {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-2">
                <input
                  id="rememberMe"
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  {...register('rememberMe')}
                />
                <label htmlFor="rememberMe" className="text-sm text-gray-600 cursor-pointer">Remember me for 7 days</label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center py-2.5 text-base"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Signing in…
                  </>
                ) : 'Sign In'}
              </button>
            </form>
          </div>

          {/* Demo credentials */}
          <div className="card p-4 border-dashed border-indigo-200 bg-indigo-50/60">
            <p className="text-xs font-semibold text-indigo-700 mb-2.5 flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-indigo-200 text-indigo-700 text-center text-[10px] leading-4 font-bold">i</span>
              Demo Credentials — click to auto-fill
            </p>
            <div className="space-y-1.5">
              {DEMO_CREDENTIALS.map((cred) => (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => fillCredentials(cred)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-indigo-100
                             text-xs text-gray-700 hover:border-indigo-300 hover:bg-indigo-50 transition-colors text-left"
                >
                  <span className="font-semibold text-indigo-700 w-16">{cred.role}</span>
                  <span className="text-gray-500">{cred.email}</span>
                  <span className="text-gray-400 font-mono">{cred.password}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
