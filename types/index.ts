export interface Todo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  created_at: string;
  priority: 'low' | 'medium' | 'high';
}

export type NewTodo = Omit<Todo, 'id' | 'created_at'>;
