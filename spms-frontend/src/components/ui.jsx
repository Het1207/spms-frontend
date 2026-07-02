// ─── PageHeader ───────────────────────────────────────────────────────────────
export function PageHeader({ title, breadcrumbs = [], action }) {
  return (
    <div className="mb-6">
      {breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span>/</span>}
              <span className={i === breadcrumbs.length - 1 ? 'text-gray-600 font-medium' : ''}>{crumb}</span>
            </span>
          ))}
        </nav>
      )}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value = 0, color = 'indigo', showLabel = true, size = 'md' }) {
  const pct = Math.min(100, Math.max(0, value));
  const colorMap = {
    indigo: 'bg-primary-600',
    green:  'bg-green-500',
    amber:  'bg-amber-500',
    red:    'bg-red-500',
    blue:   'bg-blue-500',
  };
  const heightMap = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };
  const barColor = pct >= 80 ? colorMap.green : pct >= 40 ? colorMap.indigo : colorMap.amber;

  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-gray-100 rounded-full overflow-hidden ${heightMap[size]}`}>
        <div
          className={`${barColor} ${heightMap[size]} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && <span className="text-xs font-medium text-gray-600 shrink-0 w-9 text-right">{pct.toFixed(0)}%</span>}
    </div>
  );
}

// ─── FormField wrappers ───────────────────────────────────────────────────────
export function FormField({ label, error, required, children, hint }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="label">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function TextInput({ register, name, error, placeholder, type = 'text', ...rest }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      className={`input-field ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-400' : ''}`}
      {...(register ? register(name) : {})}
      {...rest}
    />
  );
}

export function SelectInput({ register, name, error, options = [], placeholder = 'Select…', ...rest }) {
  return (
    <select
      className={`input-field ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-400' : ''}`}
      {...(register ? register(name) : {})}
      {...rest}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}

export function TextArea({ register, name, error, rows = 3, placeholder, ...rest }) {
  return (
    <textarea
      rows={rows}
      placeholder={placeholder}
      className={`input-field resize-none ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-400' : ''}`}
      {...(register ? register(name) : {})}
      {...rest}
    />
  );
}

export function DateInput({ register, name, error, ...rest }) {
  return (
    <input
      type="date"
      className={`input-field ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-400' : ''}`}
      {...(register ? register(name) : {})}
      {...rest}
    />
  );
}

// ─── ActionButtons ────────────────────────────────────────────────────────────
import { Pencil, Trash2, Eye } from 'lucide-react';

export function EditButton({ onClick, title = 'Edit' }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-md text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
    >
      <Pencil size={15} />
    </button>
  );
}

export function DeleteButton({ onClick, title = 'Delete' }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-md text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
    >
      <Trash2 size={15} />
    </button>
  );
}

export function ViewButton({ onClick, title = 'View' }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-md text-gray-400 hover:bg-green-50 hover:text-green-600 transition-colors"
    >
      <Eye size={15} />
    </button>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
          <Icon size={26} className="text-gray-400" />
        </div>
      )}
      <p className="text-sm font-medium text-gray-600">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
