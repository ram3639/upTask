import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Coffee, X } from 'lucide-react';

const FOCUS_DURATION = 25 * 60; // 25 minutes in seconds
const BREAK_DURATION = 5 * 60; // 5 minutes
const LONG_BREAK = 15 * 60; // 15 minutes

const PomodoroTimer = ({ task, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState('focus'); // focus | break | longBreak
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef(null);

  const totalDuration =
    phase === 'focus'
      ? FOCUS_DURATION
      : phase === 'break'
      ? BREAK_DURATION
      : LONG_BREAK;

  const progress = ((totalDuration - timeLeft) / totalDuration) * 100;

  const tick = useCallback(() => {
    setTimeLeft((prev) => {
      if (prev <= 1) {
        // Phase complete
        clearInterval(intervalRef.current);
        setIsRunning(false);

        if (phase === 'focus') {
          const newSessions = sessions + 1;
          setSessions(newSessions);
          // Every 4 sessions, take a long break
          if (newSessions % 4 === 0) {
            setPhase('longBreak');
            return LONG_BREAK;
          } else {
            setPhase('break');
            return BREAK_DURATION;
          }
        } else {
          setPhase('focus');
          return FOCUS_DURATION;
        }
      }
      return prev - 1;
    });
  }, [phase, sessions]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, tick]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setPhase('focus');
    setTimeLeft(FOCUS_DURATION);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const phaseColors = {
    focus: 'text-primary',
    break: 'text-success',
    longBreak: 'text-warning',
  };

  const phaseLabels = {
    focus: 'Focus Time',
    break: 'Short Break',
    longBreak: 'Long Break',
  };

  // SVG circle properties
  const size = 200;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="glass-card p-6 w-full max-w-xs mx-auto animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className={`text-sm font-semibold ${phaseColors[phase]}`}>
            {phaseLabels[phase]}
          </p>
          <p className="text-xs text-textMuted">Session {sessions + 1}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-md text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Timer circle */}
      <div className="relative flex items-center justify-center my-4">
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-borderline"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`${phaseColors[phase]} transition-all duration-1000 ease-linear`}
          />
        </svg>

        {/* Time display */}
        <div className="absolute text-center">
          <p className="text-4xl font-bold text-textMain tabular-nums tracking-wider">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </p>
          {task && (
            <p className="text-xs text-textMuted mt-1 max-w-[140px] truncate">
              {task.text}
            </p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mt-4">
        <button
          onClick={resetTimer}
          className="p-2.5 rounded-xl text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
          title="Reset"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          onClick={toggleTimer}
          className={`p-4 rounded-2xl transition-all duration-200 active:scale-95 ${
            isRunning
              ? 'bg-warning/10 text-warning hover:bg-warning/20'
              : 'bg-primary text-white hover:bg-primary-hover shadow-glow'
          }`}
        >
          {isRunning ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6 ml-0.5" />
          )}
        </button>

        <button
          onClick={() => {
            setPhase('break');
            setTimeLeft(BREAK_DURATION);
            setIsRunning(false);
          }}
          className="p-2.5 rounded-xl text-textMuted hover:text-success hover:bg-success/5 transition-colors"
          title="Take a break"
        >
          <Coffee className="w-5 h-5" />
        </button>
      </div>

      {/* Session dots */}
      <div className="flex items-center justify-center gap-1.5 mt-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-colors ${
              i < sessions % 4
                ? 'bg-primary'
                : i === sessions % 4 && phase === 'focus'
                ? 'bg-primary/40 animate-pulse'
                : 'bg-borderline'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default PomodoroTimer;
