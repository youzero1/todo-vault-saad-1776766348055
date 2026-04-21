'use client';

import { Todo } from '@/types';
import { Trash2, CheckCircle2, Circle, Flag } from 'lucide-react';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

const priorityConfig = {
  high: { label: 'High', color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200' },
  medium: { label: 'Medium', color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200' },
  low: { label: 'Low', color: 'text-green-500', bg: 'bg-green-50', border: 'border-green-200' },
};

export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const priority = priorityConfig[todo.priority] || priorityConfig.medium;

  return (
    <div
      className={`bg-white rounded-2xl p-4 shadow-sm border transition-all ${
        todo.completed ? 'border-gray-100 opacity-70' : 'border-purple-100 hover:shadow-md'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(todo.id, todo.completed)}
          className="mt-0.5 shrink-0 transition-transform active:scale-90"
        >
          {todo.completed ? (
            <CheckCircle2 size={22} className="text-violet-500" />
          ) : (
            <Circle size={22} className="text-gray-300 hover:text-violet-400 transition-colors" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p
            className={`font-medium text-gray-800 leading-snug ${
              todo.completed ? 'line-through text-gray-400' : ''
            }`}
          >
            {todo.title}
          </p>
          {todo.description && (
            <p className="text-sm text-gray-500 mt-0.5 truncate">{todo.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${priority.bg} ${priority.color} ${priority.border} border`}
            >
              <Flag size={10} />
              {priority.label}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(todo.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>

        {/* Delete */}
        <button
          onClick={() => onDelete(todo.id)}
          className="shrink-0 p-1.5 rounded-xl text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
