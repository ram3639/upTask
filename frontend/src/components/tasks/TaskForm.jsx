import { useState } from 'react';
import { X, Plus, Trash2, Sparkles, Calendar, Clock, Tag } from 'lucide-react';
import { useTasks } from '../../contexts/TaskContext';
import NlpInput from './NlpInput';

const TaskForm = ({ task, onClose }) => {
  const { createTask, updateTask } = useTasks();
  const isEditing = !!task;

  const [mode, setMode] = useState('manual'); // manual | nlp
  const [text, setText] = useState(task?.text || '');
  const [priority, setPriority] = useState(task?.priority || 'Medium');
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
  );
  const [startTime, setStartTime] = useState(
    task?.startTime
      ? new Date(task.startTime).toISOString().slice(11, 16)
      : ''
  );
  const [endTime, setEndTime] = useState(
    task?.endTime ? new Date(task.endTime).toISOString().slice(11, 16) : ''
  );
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState(task?.tags || []);
  const [subtasks, setSubtasks] = useState(task?.subtasks || []);
  const [newSubtask, setNewSubtask] = useState('');
  const [notes, setNotes] = useState(task?.notes || '');
  const [isAllDay, setIsAllDay] = useState(task?.isAllDay || false);
  const [saving, setSaving] = useState(false);

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const addSubtask = () => {
    const trimmed = newSubtask.trim();
    if (trimmed) {
      setSubtasks([...subtasks, { title: trimmed, isCompleted: false }]);
      setNewSubtask('');
    }
  };

  const removeSubtask = (index) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  const handleNlpCreate = async (nlpData) => {
    setSaving(true);
    try {
      await createTask({
        ...nlpData,
        useNlp: true,
        tags,
        priority,
        subtasks,
        notes,
      });
      onClose();
    } catch (err) {
      console.error('NLP create error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setSaving(true);
    try {
      const taskData = {
        text: text.trim(),
        priority,
        tags,
        subtasks,
        notes,
        isAllDay,
      };

      if (dueDate) {
        taskData.dueDate = new Date(dueDate).toISOString();
      }

      if (startTime && dueDate) {
        taskData.startTime = new Date(`${dueDate}T${startTime}`).toISOString();
      }

      if (endTime && dueDate) {
        taskData.endTime = new Date(`${dueDate}T${endTime}`).toISOString();
      }

      if (isEditing) {
        await updateTask(task._id, taskData);
      } else {
        await createTask(taskData);
      }

      onClose();
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-surface border border-borderline rounded-2xl shadow-2xl animate-slide-up max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ─── Header ─────────────────────────────── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-borderline">
          <h3 className="text-lg font-semibold text-textMain">
            {isEditing ? 'Edit Task' : 'New Task'}
          </h3>

          <div className="flex items-center gap-2">
            {/* Mode toggle (only for new tasks) */}
            {!isEditing && (
              <div className="flex items-center bg-background rounded-lg p-0.5 mr-2">
                <button
                  onClick={() => setMode('manual')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    mode === 'manual'
                      ? 'bg-surface text-textMain shadow-sm'
                      : 'text-textMuted hover:text-textMain'
                  }`}
                >
                  Manual
                </button>
                <button
                  onClick={() => setMode('nlp')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${
                    mode === 'nlp'
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-textMuted hover:text-textMain'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  Smart
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ─── Body ───────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {mode === 'nlp' && !isEditing ? (
            <NlpInput onSubmit={handleNlpCreate} saving={saving} />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Task text */}
              <div>
                <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 block">
                  Task
                </label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="What needs to be done?"
                  className="input-field text-base"
                  autoFocus
                  required
                />
              </div>

              {/* Priority & All Day */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 block">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="input-field"
                  >
                    <option value="Low">🟢 Low</option>
                    <option value="Medium">🔵 Medium</option>
                    <option value="High">🟠 High</option>
                    <option value="Urgent">🔴 Urgent</option>
                  </select>
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-textMuted hover:text-textMain transition-colors">
                    <input
                      type="checkbox"
                      checked={isAllDay}
                      onChange={(e) => setIsAllDay(e.target.checked)}
                      className="w-4 h-4 rounded border-borderline bg-background text-primary focus:ring-primary/30"
                    />
                    All Day
                  </label>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="input-field"
                  />
                </div>

                {!isAllDay && (
                  <>
                    <div>
                      <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Start
                      </label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        End
                      </label>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  Tags
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add tag, press Enter"
                    className="input-field flex-1"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="btn-ghost border border-borderline"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="tag-chip cursor-pointer"
                        onClick={() => removeTag(tag)}
                      >
                        {tag}
                        <X className="w-3 h-3 ml-1" />
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Subtasks */}
              <div>
                <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 block">
                  Subtasks
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSubtask();
                      }
                    }}
                    placeholder="Add subtask"
                    className="input-field flex-1"
                  />
                  <button
                    type="button"
                    onClick={addSubtask}
                    className="btn-ghost border border-borderline"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {subtasks.length > 0 && (
                  <div className="space-y-1">
                    {subtasks.map((st, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background"
                      >
                        <span className="text-sm text-textMain/80 flex-1">
                          {st.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSubtask(i)}
                          className="text-textMuted hover:text-danger transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-medium text-textMuted uppercase tracking-wider mb-1.5 block">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes (Markdown supported)"
                  rows={3}
                  className="input-field resize-none"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={!text.trim() || saving}
                className="btn-primary w-full"
              >
                {saving
                  ? 'Saving...'
                  : isEditing
                  ? 'Update Task'
                  : 'Create Task'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskForm;
