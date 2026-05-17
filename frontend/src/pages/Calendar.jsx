import { useEffect } from 'react';
import TopBar from '../components/layout/TopBar';
import CalendarView from '../components/calendar/CalendarView';
import { useTasks } from '../contexts/TaskContext';

const Calendar = () => {
  const { fetchTasks } = useTasks();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div className="min-h-screen">
      <TopBar title="Calendar" subtitle="Visualize your schedule" />
      <div className="px-8 py-6">
        <CalendarView />
      </div>
    </div>
  );
};

export default Calendar;
