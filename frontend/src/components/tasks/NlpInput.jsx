import { useState } from 'react';
import { Sparkles, Calendar, Clock, ArrowRight, Loader2 } from 'lucide-react';
import { useTasks } from '../../contexts/TaskContext';

const NlpInput = ({ onSubmit, saving }) => {
  const { previewNlp } = useTasks();
  const [text, setText] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePreview = async () => {
    if (!text.trim()) return;

    setLoading(true);
    try {
      const result = await previewNlp(text);
      setPreview(result);
    } catch (err) {
      console.error('Preview error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!text.trim()) return;
    onSubmit({ text: text.trim() });
  };

  const formatDate = (date) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('en-IN', {
      weekday: 'short',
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

  return (
    <div className="space-y-4">
      {/* NLP Info */}
      <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
        <Sparkles className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm text-textMain font-medium">Smart Input</p>
          <p className="text-xs text-textMuted mt-0.5">
            Type naturally — e.g., "Study Indian Geography tomorrow from 6pm to
            8pm" and we'll extract the details automatically.
          </p>
        </div>
      </div>

      {/* Text input */}
      <div>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setPreview(null); // Clear preview on change
          }}
          placeholder='Try: "Complete React project by Friday 5pm"'
          rows={3}
          className="input-field text-base resize-none"
          autoFocus
        />
      </div>

      {/* Preview button */}
      <button
        type="button"
        onClick={handlePreview}
        disabled={!text.trim() || loading}
        className="btn-ghost border border-borderline w-full justify-center"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Sparkles className="w-4 h-4 text-primary" />
        )}
        {loading ? 'Parsing...' : 'Preview Parsed Result'}
      </button>

      {/* Preview result */}
      {preview && (
        <div className="p-4 rounded-xl bg-background border border-borderline space-y-3 animate-slide-up">
          <p className="text-xs font-semibold text-textMuted uppercase tracking-wider">
            Parsed Result
          </p>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-textMuted w-16">Task:</span>
              <span className="text-sm text-textMain font-medium">
                {preview.text}
              </span>
            </div>

            {preview.startTime && (
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-textMuted" />
                <span className="text-xs text-textMuted w-12">Start:</span>
                <span className="text-sm text-success">
                  {formatDate(preview.startTime)} at{' '}
                  {formatTime(preview.startTime)}
                </span>
              </div>
            )}

            {preview.endTime && (
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-textMuted" />
                <span className="text-xs text-textMuted w-12">End:</span>
                <span className="text-sm text-warning">
                  {formatDate(preview.endTime)} at{' '}
                  {formatTime(preview.endTime)}
                </span>
              </div>
            )}

            {preview.isAllDay && (
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary">
                  All-day event
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirm button */}
      <button
        type="button"
        onClick={handleConfirm}
        disabled={!text.trim() || saving}
        className="btn-primary w-full"
      >
        {saving ? (
          'Creating...'
        ) : (
          <>
            Create Task
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
};

export default NlpInput;
