import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Moon, Sun, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTasks } from '../../contexts/TaskContext';

const TopBar = ({ title, subtitle }) => {
  const { user } = useAuth();
  const { tasks, searchQuery, setSearchQuery } = useTasks();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);

  // find tasks due today or tomorrow
  const upcomingTasks = (tasks || []).filter(t => {
    if (t.isCompleted || !t.dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 2);
    const due = new Date(t.dueDate);
    return due >= today && due < tomorrow;
  });

  const handleToggleNotifications = () => {
    setShowNotifications(!showNotifications);
    setHasUnread(false);
  };

  return (
    <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-borderline">
      <div className="flex items-center justify-between px-8 py-4">
        {/* ─── Page Title ─────────────────────────── */}
        <div>
          <h2 className="text-xl font-bold text-textMain">{title}</h2>
          {subtitle && (
            <p className="text-sm text-textMuted mt-0.5">{subtitle}</p>
          )}
        </div>

        {/* ─── Search & Actions ───────────────────── */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10 w-64 text-sm py-2"
            />
          </div>

          <div className="relative">
            <button 
              onClick={handleToggleNotifications}
              className="relative p-2 rounded-lg text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {hasUnread && upcomingTasks.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
              )}
            </button>
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 bg-surface border border-borderline rounded-xl shadow-2xl z-50 animate-fade-in overflow-hidden">
                <div className="p-4 border-b border-white/5 font-semibold text-textMain text-sm">
                  Notifications
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {upcomingTasks.length === 0 ? (
                    <div className="p-6 text-center text-textMuted">
                      <p className="text-sm">You are all caught up! 🎉</p>
                    </div>
                  ) : (
                    upcomingTasks.map(task => (
                      <div 
                        key={task._id} 
                        className="p-4 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors" 
                        onClick={() => {
                          setShowNotifications(false);
                          navigate('/dashboard', { state: { openTaskId: task._id } });
                        }}
                      >
                        <div className="flex items-center gap-2 text-warning mb-1">
                          <Clock className="w-3 h-3" />
                          <p className="text-xs font-semibold uppercase tracking-wider">Due Soon</p>
                        </div>
                        <p className="text-sm text-textMain font-medium truncate">{task.title}</p>
                        <p className="text-xs text-textMuted mt-1">
                          Complete this task soon to stay on track.
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User avatar */}
          <div 
            onClick={() => navigate('/settings')}
            className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary cursor-pointer hover:ring-2 hover:ring-primary/30 transition-all"
          >
            {user?.email?.charAt(0)?.toUpperCase() || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
