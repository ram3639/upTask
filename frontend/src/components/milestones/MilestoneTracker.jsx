import { useMemo } from 'react';
import { Target, TrendingUp, CheckCircle2 } from 'lucide-react';
import { useTasks } from '../../contexts/TaskContext';

const MilestoneTracker = () => {
  const { tasks } = useTasks();

  const milestones = useMemo(() => {
    // Group tasks by tags
    const tagGroups = {};

    tasks.forEach((task) => {
      if (task.tags?.length > 0) {
        task.tags.forEach((tag) => {
          if (!tagGroups[tag]) {
            tagGroups[tag] = { total: 0, completed: 0, tasks: [] };
          }
          tagGroups[tag].total++;
          if (task.isCompleted) tagGroups[tag].completed++;
          tagGroups[tag].tasks.push(task);
        });
      }
    });

    // Also add an "All Tasks" milestone
    const allTasks = {
      total: tasks.length,
      completed: tasks.filter((t) => t.isCompleted).length,
    };

    return { tagGroups, allTasks };
  }, [tasks]);

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'bg-success';
    if (percentage >= 50) return 'bg-primary';
    if (percentage >= 25) return 'bg-warning';
    return 'bg-danger';
  };

  const { tagGroups, allTasks } = milestones;
  const overallPercentage =
    allTasks.total > 0
      ? Math.round((allTasks.completed / allTasks.total) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* ─── Overall Progress ────────────────────── */}
      <div className="glass-card p-6 animate-fade-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-textMuted">Overall Progress</p>
            <p className="text-2xl font-bold text-textMain">
              {overallPercentage}%
            </p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-sm text-textMuted">Completed</p>
            <p className="text-lg font-semibold text-success">
              {allTasks.completed}
              <span className="text-textMuted font-normal">
                /{allTasks.total}
              </span>
            </p>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="w-full h-3 rounded-full bg-background overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-out ${getProgressColor(
              overallPercentage
            )}`}
            style={{
              width: `${overallPercentage}%`,
              '--progress-width': `${overallPercentage}%`,
            }}
          />
        </div>
      </div>

      {/* ─── Tag-based Milestones ────────────────── */}
      {Object.keys(tagGroups).length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(tagGroups)
            .sort(([, a], [, b]) => b.total - a.total)
            .map(([tag, data], index) => {
              const percentage =
                data.total > 0
                  ? Math.round((data.completed / data.total) * 100)
                  : 0;

              return (
                <div
                  key={tag}
                  className="glass-card p-4 animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold text-textMain">
                        {tag}
                      </span>
                    </div>
                    <span className="text-xs text-textMuted">
                      {data.completed}/{data.total}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-background overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${getProgressColor(
                        percentage
                      )}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-textMuted">
                      {percentage}% complete
                    </span>
                    {percentage === 100 && (
                      <span className="flex items-center gap-1 text-xs text-success">
                        <CheckCircle2 className="w-3 h-3" />
                        Done!
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      ) : (
        <div className="glass-card p-8 text-center">
          <Target className="w-10 h-10 text-textMuted/30 mx-auto mb-3" />
          <p className="text-textMuted text-sm">
            Add tags to your tasks to see milestone progress here.
          </p>
        </div>
      )}
    </div>
  );
};

export default MilestoneTracker;
