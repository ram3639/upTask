import { useEffect } from 'react';
import TopBar from '../components/layout/TopBar';
import MilestoneTracker from '../components/milestones/MilestoneTracker';
import { useTasks } from '../contexts/TaskContext';

const Milestones = () => {
  const { fetchTasks } = useTasks();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div className="min-h-screen">
      <TopBar title="Milestones" subtitle="Track your progress by tag" />
      <div className="px-8 py-6">
        <MilestoneTracker />
      </div>
    </div>
  );
};

export default Milestones;
