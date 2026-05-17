import { PackageOpen, Plus } from 'lucide-react';

const EmptyState = ({
  icon: Icon = PackageOpen,
  message = "No tasks yet, let's create one!",
  actionLabel = 'New Task',
  onAction,
  showAction = true,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      {/* Illustration container */}
      <div className="w-28 h-28 rounded-2xl bg-surface border border-borderline flex items-center justify-center mb-6 shadow-glass">
        <Icon className="w-12 h-12 text-textMuted/40" strokeWidth={1.5} />
      </div>

      {/* Message */}
      <p className="text-textMuted text-base mb-6 text-center max-w-sm">
        {message}
      </p>

      {/* CTA */}
      {showAction && onAction && (
        <button onClick={onAction} className="btn-primary">
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
