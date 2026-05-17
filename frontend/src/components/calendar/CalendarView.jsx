import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTasks } from '../../contexts/TaskContext';
import PriorityBadge from '../shared/PriorityBadge';

const CalendarView = () => {
  const { tasks } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();

    const calendar = [];

    // Previous month padding
    for (let i = firstDay - 1; i >= 0; i--) {
      calendar.push({
        day: daysInPrev - i,
        currentMonth: false,
        date: new Date(year, month - 1, daysInPrev - i),
      });
    }

    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      calendar.push({
        day: d,
        currentMonth: true,
        date: new Date(year, month, d),
      });
    }

    // Next month padding
    const remaining = 42 - calendar.length;
    for (let i = 1; i <= remaining; i++) {
      calendar.push({
        day: i,
        currentMonth: false,
        date: new Date(year, month + 1, i),
      });
    }

    return calendar;
  }, [year, month]);

  const getTasksForDate = (date) => {
    return tasks.filter((task) => {
      const taskDate = task.dueDate || task.startTime;
      if (!taskDate) return false;
      const td = new Date(taskDate);
      return (
        td.getFullYear() === date.getFullYear() &&
        td.getMonth() === date.getMonth() &&
        td.getDate() === date.getDate()
      );
    });
  };

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1));
  const goToToday = () => setCurrentDate(new Date());

  const selectedTasks = selectedDay ? getTasksForDate(selectedDay) : [];

  return (
    <div className="space-y-6">
      {/* ─── Header ──────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-textMain">{monthName}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={goToToday}
            className="text-xs text-primary hover:text-primary-hover px-3 py-1.5 rounded-lg border border-primary/20 hover:bg-primary/5 transition-colors"
          >
            Today
          </button>
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ─── Calendar Grid ───────────────────────── */}
      <div className="glass-card overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-borderline">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div
              key={d}
              className="py-3 text-center text-xs font-semibold text-textMuted uppercase tracking-wider"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Date cells */}
        <div className="grid grid-cols-7">
          {days.map(({ day, currentMonth, date }, index) => {
            const dayTasks = getTasksForDate(date);
            const today = isToday(date);
            const selected =
              selectedDay &&
              date.toDateString() === selectedDay.toDateString();

            return (
              <button
                key={index}
                onClick={() => setSelectedDay(date)}
                className={`relative h-24 p-2 border-b border-r border-borderline/50 text-left transition-colors hover:bg-white/[0.02] ${
                  !currentMonth ? 'opacity-30' : ''
                } ${selected ? 'bg-primary/5 border-primary/20' : ''}`}
              >
                <span
                  className={`text-xs font-medium inline-flex items-center justify-center w-6 h-6 rounded-full ${
                    today
                      ? 'bg-primary text-white'
                      : selected
                      ? 'text-primary'
                      : 'text-textMuted'
                  }`}
                >
                  {day}
                </span>

                {/* Task dots */}
                <div className="mt-1 space-y-0.5">
                  {dayTasks.slice(0, 3).map((task) => (
                    <div
                      key={task._id}
                      className={`text-[10px] leading-tight truncate px-1 py-0.5 rounded ${
                        task.isCompleted
                          ? 'text-textMuted/50 line-through'
                          : task.priority === 'Urgent'
                          ? 'text-danger bg-danger/10'
                          : task.priority === 'High'
                          ? 'text-warning bg-warning/10'
                          : 'text-primary bg-primary/10'
                      }`}
                    >
                      {task.text}
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="text-[10px] text-textMuted">
                      +{dayTasks.length - 3} more
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Selected Day Detail ─────────────────── */}
      {selectedDay && (
        <div className="glass-card p-4 animate-slide-up">
          <h4 className="text-sm font-semibold text-textMain mb-3">
            {selectedDay.toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </h4>

          {selectedTasks.length === 0 ? (
            <p className="text-sm text-textMuted">No tasks on this day.</p>
          ) : (
            <div className="space-y-2">
              {selectedTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.02] transition-colors"
                >
                  <div
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      task.priority === 'Urgent'
                        ? 'bg-danger'
                        : task.priority === 'High'
                        ? 'bg-warning'
                        : task.priority === 'Medium'
                        ? 'bg-primary'
                        : 'bg-success'
                    }`}
                  />
                  <span
                    className={`text-sm flex-1 ${
                      task.isCompleted
                        ? 'line-through text-textMuted'
                        : 'text-textMain'
                    }`}
                  >
                    {task.text}
                  </span>
                  <PriorityBadge priority={task.priority} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarView;
