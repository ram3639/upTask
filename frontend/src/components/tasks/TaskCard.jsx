import { useState } from 'react';
import {
  Check,
  Clock,
  Calendar,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit3,
  GripVertical,
} from 'lucide-react';
import PriorityBadge from '../shared/PriorityBadge';
import TagChip from '../shared/TagChip';
import { useTasks } from '../../contexts/TaskContext';

const TaskCard = ({ task, onEdit }) => {
  const { toggleComplete, toggleSubtask, deleteTask } = useTasks();
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteTask(task._id);
    } catch {
      setDeleting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (date) => {
    if (!date) return null;
    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const completedSubtasks = task.subtasks?.filter((s) => s.isCompleted).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  return (
    <div
      className={`glass-card p-4 group animate-fade-in transition-all duration-300 ${
        task.isCompleted ? 'opacity-60' : ''
      } ${deleting ? 'scale-95 opacity-0' : ''}`}
    >
      {/* ─── Main Row ───────────────────────────── */}
      <div className="flex items-start gap-3">
        {/* Completion checkbox */}
        <button
          onClick={() => toggleComplete(task._id)}
          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 ${
            task.isCompleted
              ? 'bg-primary border-primary'
              : 'border-borderline hover:border-primary/50'
          }`}
        >
          {task.isCompleted && <Check className="w-3 h-3 text-white" />}
        </button>

        {/* Task content */}
        <div className="flex-1 min-w-0">
          <p
            className={`text-sm font-medium leading-relaxed ${
              task.isCompleted
                ? 'line-through text-textMuted'
                : 'text-textMain'
            }`}
          >
            {task.text}
          </p>

          {/* Meta row */}
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <PriorityBadge priority={task.priority} />

            {task.dueDate && (
              <span className="flex items-center gap-1 text-xs text-textMuted">
                <Calendar className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}

            {task.startTime && task.endTime && (
              <span className="flex items-center gap-1 text-xs text-textMuted">
                <Clock className="w-3 h-3" />
                {formatTime(task.startTime)} — {formatTime(task.endTime)}
              </span>
            )}

            {totalSubtasks > 0 && (
              <span className="text-xs text-textMuted">
                {completedSubtasks}/{totalSubtasks} subtasks
              </span>
            )}

            {task.source && task.source !== 'manual' && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium uppercase">
                {task.source}
              </span>
            )}
          </div>

          {/* Tags */}
          {task.tags?.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              {task.tags.map((tag) => (
                <TagChip key={tag} label={tag} />
              ))}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit?.(task)}
            className="p-1.5 rounded-md text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
            title="Edit"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          {(totalSubtasks > 0 || task.notes) && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1.5 rounded-md text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
              title={expanded ? 'Collapse' : 'Show details'}
            >
              {expanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            onClick={handleDelete}
            className="p-1.5 rounded-md text-textMuted hover:text-danger hover:bg-danger/10 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── Notes & Subtasks (Expanded) ─────────── */}
      {expanded && (
        <div className="mt-3 ml-8 space-y-4 animate-slide-up">
          {/* Full Notes */}
          {task.notes && (
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
              <p className="text-xs text-textMuted leading-relaxed whitespace-pre-wrap">
                <span className="opacity-50 mr-2">📝</span>
                {task.notes}
              </p>
            </div>
          )}

          {/* Subtasks */}
          {totalSubtasks > 0 && (
            <div className="space-y-1.5">
              {task.subtasks.map((subtask) => (
                <div
                  key={subtask._id}
                  className="flex items-center gap-2.5 py-1.5 px-3 rounded-lg hover:bg-white/[0.02] transition-colors"
                >
                  <button
                    onClick={() => toggleSubtask(task._id, subtask._id)}
                    className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-all ${
                      subtask.isCompleted
                        ? 'bg-success/80 border-success/80'
                        : 'border-borderline hover:border-success/50'
                    }`}
                  >
                    {subtask.isCompleted && (
                      <Check className="w-2.5 h-2.5 text-white" />
                    )}
                  </button>
                  <span
                    className={`text-sm ${
                      subtask.isCompleted
                        ? 'line-through text-textMuted'
                        : 'text-textMain/80'
                    }`}
                  >
                    {subtask.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Notes preview (Collapsed) ────────────── */}
      {task.notes && !expanded && (
        <p className="mt-2 ml-8 text-xs text-textMuted/60 truncate italic">
          📝 {task.notes.slice(0, 80)}
          {task.notes.length > 80 ? '...' : ''}
        </p>
      )}
    </div>
  );
};

export default TaskCard;
