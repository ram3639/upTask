import { X } from 'lucide-react';

const TagChip = ({ label, onRemove, clickable = false }) => {
  return (
    <span
      className={`tag-chip ${
        clickable ? 'cursor-pointer hover:bg-primary/20' : ''
      } transition-colors`}
    >
      <span>{label}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 hover:text-textMain transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};

export default TagChip;
