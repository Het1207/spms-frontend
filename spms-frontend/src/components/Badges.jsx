export function StatusBadge({ statusName, cssClass }) {
  const fallback = 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cssClass ?? fallback}`}>
      {statusName ?? '—'}
    </span>
  );
}

export function PriorityBadge({ priorityName, cssClass }) {
  const fallback = 'bg-gray-100 text-gray-700';
  const dotColor = {
    'Low':      'bg-gray-400',
    'Medium':   'bg-amber-400',
    'High':     'bg-orange-500',
    'Critical': 'bg-red-500',
  }[priorityName] ?? 'bg-gray-400';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${cssClass ?? fallback}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {priorityName ?? '—'}
    </span>
  );
}

export function RoleBadge({ role }) {
  const map = {
    Admin:   'bg-indigo-100 text-indigo-700',
    Faculty: 'bg-purple-100 text-purple-700',
    Student: 'bg-cyan-100 text-cyan-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[role] ?? 'bg-gray-100 text-gray-700'}`}>
      {role}
    </span>
  );
}

export function ActiveBadge({ isActive }) {
  return isActive ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
      Inactive
    </span>
  );
}
