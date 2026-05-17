import { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const TaskContext = createContext(null);

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used within TaskProvider');
  return context;
};

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.tasks || []);
      return data.tasks;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch tasks');
      console.error('Fetch tasks error:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (taskData) => {
    try {
      // Include client timezone offset to ensure correct NLP time parsing
      taskData.timezoneOffset = new Date().getTimezoneOffset();
      const { data } = await api.post('/tasks', taskData);
      setTasks((prev) => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create task');
      throw err;
    }
  }, []);

  const updateTask = useCallback(async (taskId, updates) => {
    try {
      if (updates.useNlp) {
         updates.timezoneOffset = new Date().getTimezoneOffset();
      }
      const { data } = await api.put(`/tasks/${taskId}`, updates);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, ...data } : t))
      );
      return data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update task');
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete task');
      throw err;
    }
  }, []);

  const toggleComplete = useCallback(async (taskId) => {
    try {
      const { data } = await api.patch(`/tasks/${taskId}/complete`);
      setTasks((prev) =>
        prev.map((t) =>
          t._id === taskId ? { ...t, isCompleted: data.isCompleted } : t
        )
      );
      return data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to toggle task');
      throw err;
    }
  }, []);

  const toggleSubtask = useCallback(async (taskId, subtaskId) => {
    try {
      const { data } = await api.patch(
        `/tasks/${taskId}/subtasks/${subtaskId}/complete`
      );
      setTasks((prev) =>
        prev.map((t) => {
          if (t._id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.map((st) =>
              st._id === subtaskId
                ? { ...st, isCompleted: data.isCompleted }
                : st
            ),
          };
        })
      );
      return data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to toggle subtask');
      throw err;
    }
  }, []);

  const previewNlp = useCallback(async (text) => {
    try {
      const timezoneOffset = new Date().getTimezoneOffset();
      const { data } = await api.post('/tasks/nlp/preview', { text, timezoneOffset });
      return data;
    } catch (err) {
      console.error('NLP preview error:', err);
      return null;
    }
  }, []);

  const value = {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    toggleSubtask,
    previewNlp,
    setError,
    searchQuery,
    setSearchQuery,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export default TaskContext;
