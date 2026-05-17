import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, Timer, TrendingUp, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import TopBar from '../components/layout/TopBar';
import TaskList from '../components/tasks/TaskList';
import TaskForm from '../components/tasks/TaskForm';
import PomodoroTimer from '../components/pomodoro/PomodoroTimer';
import { useTasks } from '../contexts/TaskContext';

const Dashboard = () => {
  const { user } = useAuth();
  const { tasks, loading, fetchTasks } = useTasks();
  const location = useLocation();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [highlightTaskId, setHighlightTaskId] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (location.state?.openTaskId) {
      const targetId = location.state.openTaskId;
      setHighlightTaskId(targetId);
      
      // Scroll to task
      setTimeout(() => {
        const el = document.getElementById(`task-${targetId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);

      // Clean up the location state
      navigate('.', { replace: true, state: {} });

      // Remove highlight after 2 seconds
      const timer = setTimeout(() => {
        setHighlightTaskId(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [location.state, navigate]);

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.isCompleted).length;
  const urgentTasks = tasks.filter(
    (t) => t.priority === 'Urgent' && !t.isCompleted
  ).length;
  const dueTodayTasks = tasks.filter((t) => {
    if (!t.dueDate || t.isCompleted) return false;
    const today = new Date();
    const due = new Date(t.dueDate);
    return (
      due.getDate() === today.getDate() &&
      due.getMonth() === today.getMonth() &&
      due.getFullYear() === today.getFullYear()
    );
  }).length;

  const stats = [
    {
      label: 'Total Tasks',
      value: totalTasks,
      icon: TrendingUp,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Completed',
      value: completedTasks,
      icon: CheckCircle2,
      color: 'text-success',
      bg: 'bg-success/10',
    },
    {
      label: 'Due Today',
      value: dueTodayTasks,
      icon: Clock,
      color: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      label: 'Urgent',
      value: urgentTasks,
      icon: AlertCircle,
      color: 'text-danger',
      bg: 'bg-danger/10',
    },
  ];

  return (
    <div className="min-h-screen">
      <TopBar
        title={`Hello, ${user?.username || user?.email?.split('@')[0] || 'User'}!`}
        subtitle={`${
          new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })
        }`}
      />

      <div className="px-8 py-6">
        {/* ─── Stats Grid ────────────────────────── */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon, color, bg }, index) => (
            <div
              key={label}
              className="glass-card p-4 animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-textMuted font-medium uppercase tracking-wider">
                    {label}
                  </p>
                  <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}
                >
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Action Bar ────────────────────────── */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-textMain">My Tasks</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPomodoro(!showPomodoro)}
              className={`btn-ghost border border-borderline ${
                showPomodoro ? 'text-primary border-primary/30' : ''
              }`}
            >
              <Timer className="w-4 h-4" />
              Pomodoro
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          </div>
        </div>

        {/* ─── Main Content ──────────────────────── */}
        <div className="flex gap-6">
          {/* Task list */}
          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <TaskList
                tasks={tasks}
                onNewTask={() => setShowForm(true)}
                onEditTask={handleEdit}
                highlightTaskId={highlightTaskId}
              />
            )}
          </div>

          {/* Pomodoro sidebar */}
          {showPomodoro && (
            <div className="w-72 flex-shrink-0 animate-slide-right">
              <PomodoroTimer
                task={tasks.find((t) => !t.isCompleted)}
                onClose={() => setShowPomodoro(false)}
              />
            </div>
          )}
        </div>
      </div>

      {/* ─── Task Form Modal ─────────────────────── */}
      {showForm && (
        <TaskForm task={editingTask} onClose={handleCloseForm} />
      )}
    </div>
  );
};

export default Dashboard;
