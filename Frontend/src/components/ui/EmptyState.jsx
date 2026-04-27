export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="w-14 h-14 bg-surface-elevated rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-500">
        {icon}
      </div>
      <p className="text-white font-semibold mb-1">{title}</p>
      {description && <p className="text-slate-400 text-sm mb-5 max-w-xs">{description}</p>}
      {action}
    </div>
  );
}
