'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Todo } from '@/types';
import TodoItem from '@/components/TodoItem';
import AddTodoModal from '@/components/AddTodoModal';
import { Plus, CheckCircle2, Circle, ListTodo, AlertCircle } from 'lucide-react';

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    setLoading(true);
    setDbError(null);

    if (!supabase) {
      setDbError('Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setDbError(`Error fetching todos: ${error.message}`);
    } else {
      setTodos((data as Todo[]) || []);
    }
    setLoading(false);
  }

  async function addTodo(title: string, description: string, priority: 'low' | 'medium' | 'high') {
    if (!supabase) return;

    const { data, error } = await supabase
      .from('todos')
      .insert([{ title, description, completed: false, priority }])
      .select()
      .single();

    if (!error && data) {
      setTodos((prev) => [data as Todo, ...prev]);
    }
  }

  async function toggleTodo(id: string, completed: boolean) {
    if (!supabase) return;

    const { error } = await supabase
      .from('todos')
      .update({ completed: !completed })
      .eq('id', id);

    if (!error) {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t))
      );
    }
  }

  async function deleteTodo(id: string) {
    if (!supabase) return;

    const { error } = await supabase.from('todos').delete().eq('id', id);

    if (!error) {
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }
  }

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="bg-violet-600 p-3 rounded-2xl shadow-lg">
            <ListTodo className="text-white" size={28} />
          </div>
          <h1 className="text-4xl font-bold text-gray-800">My Tasks</h1>
        </div>
        <p className="text-gray-500 text-sm">
          {activeCount} task{activeCount !== 1 ? 's' : ''} remaining
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100 text-center">
          <p className="text-2xl font-bold text-gray-800">{todos.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100 text-center">
          <p className="text-2xl font-bold text-amber-500">{activeCount}</p>
          <p className="text-xs text-gray-500 mt-1">Active</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100 text-center">
          <p className="text-2xl font-bold text-green-500">{completedCount}</p>
          <p className="text-xs text-gray-500 mt-1">Done</p>
        </div>
      </div>

      {/* DB Error */}
      {dbError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
          <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={18} />
          <div>
            <p className="text-amber-800 text-sm font-medium">Database not connected</p>
            <p className="text-amber-700 text-xs mt-1">{dbError}</p>
            <p className="text-amber-600 text-xs mt-2">
              Run the SQL below in your Supabase SQL Editor, then set the environment variables.
            </p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1 bg-white rounded-2xl p-1 shadow-sm border border-purple-100 mb-5">
        {(['all', 'active', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
              filter === f
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Todo List */}
      <div className="space-y-3 mb-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading tasks...</p>
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="bg-violet-50 rounded-full p-6 mb-4">
              {filter === 'completed' ? (
                <CheckCircle2 size={40} className="text-violet-300" />
              ) : (
                <Circle size={40} className="text-violet-300" />
              )}
            </div>
            <p className="text-gray-400 font-medium">
              {filter === 'completed'
                ? 'No completed tasks yet'
                : filter === 'active'
                ? 'No active tasks'
                : 'No tasks yet — add one!'}
            </p>
          </div>
        ) : (
          filteredTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
            />
          ))
        )}
      </div>

      {/* Add Button */}
      <button
        onClick={() => setShowModal(true)}
        className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-violet-200 transition-all flex items-center justify-center gap-2 active:scale-95"
      >
        <Plus size={20} />
        Add New Task
      </button>

      {/* Add Modal */}
      {showModal && (
        <AddTodoModal
          onClose={() => setShowModal(false)}
          onAdd={addTodo}
        />
      )}
    </div>
  );
}
