import { useState, useMemo } from 'react';
import { Filter, SortDesc, ListFilter } from 'lucide-react';
import TaskCard from './TaskCard';
import EmptyState from '../shared/EmptyState';
import { useTasks } from '../../contexts/TaskContext';

const TaskList = ({ tasks, onNewTask, onEditTask, highlightTaskId }) => {
  const [sortBy, setSortBy] = useState('createdAt'); // createdAt, dueDate, priority
  const [filterPriority, setFilterPriority] = useState('all');
  const [showCompleted, setShowCompleted] = useState(true);

  const { searchQuery } = useTasks();

  const priorityOrder = { Urgent: 0, High: 1, Medium: 2, Low: 3 };

  const filteredAndSorted = useMemo(() => {
    let result = [...tasks];

    // Filter by search query
    if (searchQuery && searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => 
        (t.title && t.title.toLowerCase().includes(q)) || 
        (t.notes && t.notes.toLowerCase().includes(q)) ||
        (t.tags && t.tags.some(tag => tag.toLowerCase().includes(q)))
      );
    }

    // Filter by completion
    if (!showCompleted) {
      result = result.filter((t) => !t.isCompleted);
    }

    // Filter by priority
    if (filterPriority !== 'all') {
      result = result.filter((t) => t.priority === filterPriority);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'priority') {
        return (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2);
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      // Default: createdAt (newest first)
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return result;
  }, [tasks, sortBy, filterPriority, showCompleted, searchQuery]);

  if (tasks.length === 0) {
    return (
      <EmptyState
        message="No tasks yet, let's create one!"
        actionLabel="New Task"
        onAction={onNewTask}
      />
    );
  }

  return (
    <div>
      {/* ─── Filter Bar ──────────────────────────── */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        {/* Sort */}
        <div className="flex items-center gap-2">
          <SortDesc className="w-4 h-4 text-textMuted" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-surface border border-borderline rounded-lg px-3 py-1.5 text-sm text-textMain focus:outline-none focus:border-primary transition-colors cursor-pointer"
          >
            <option value="createdAt">Newest</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>

        {/* Priority filter */}
        <div className="flex items-center gap-2">
          <ListFilter className="w-4 h-4 text-textMuted" />
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-surface border border-borderline rounded-lg px-3 py-1.5 text-sm text-textMain focus:outline-none focus:border-primary transition-colors cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="Urgent">🔴 Urgent</option>
            <option value="High">🟠 High</option>
            <option value="Medium">🔵 Medium</option>
            <option value="Low">🟢 Low</option>
          </select>
        </div>

        {/* Show completed toggle */}
        <button
          onClick={() => setShowCompleted(!showCompleted)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors border ${
            showCompleted
              ? 'border-primary/30 bg-primary/5 text-primary'
              : 'border-borderline text-textMuted hover:text-textMain'
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          {showCompleted ? 'Showing all' : 'Hiding completed'}
        </button>

        {/* Count */}
        <span className="ml-auto text-xs text-textMuted">
          {filteredAndSorted.length} task{filteredAndSorted.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ─── Task Cards ──────────────────────────── */}
      <div className="space-y-3">
        {filteredAndSorted.map((task, index) => (
          <div
            key={task._id}
            id={`task-${task._id}`}
            style={{ animationDelay: `${index * 0.05}s` }}
            className={`animate-slide-up transition-all duration-500 rounded-xl ${
              highlightTaskId === task._id ? 'ring-2 ring-primary ring-offset-2 ring-offset-background bg-primary/5' : ''
            }`}
          >
            <TaskCard task={task} onEdit={onEditTask} />
          </div>
        ))}
      </div>

      {filteredAndSorted.length === 0 && tasks.length > 0 && (
        <div className="text-center py-12">
          <p className="text-textMuted">No tasks match the current filters.</p>
          <button
            onClick={() => {
              setFilterPriority('all');
              setShowCompleted(true);
            }}
            className="mt-2 text-primary text-sm hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskList;
