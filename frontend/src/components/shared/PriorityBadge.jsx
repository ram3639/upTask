const priorityConfig = {
  Low: {
    className: 'priority-low',
    dot: 'bg-success',
  },
  Medium: {
    className: 'priority-medium',
    dot: 'bg-primary',
  },
  High: {
    className: 'priority-high',
    dot: 'bg-warning',
  },
  Urgent: {
    className: 'priority-urgent',
    dot: 'bg-danger',
  },
};

const PriorityBadge = ({ priority = 'Medium', size = 'sm' }) => {
  const config = priorityConfig[priority] || priorityConfig.Medium;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${config.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {priority}
    </span>
  );
};

export default PriorityBadge;
