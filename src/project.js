import Todo from './todo.js'; // lowercase filename matches the actual file

class Project {
  constructor(name) {
    this.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.name = name;
    this.todos = [];
    this.createdAt = new Date().toISOString();
  }

  addTodo(todo) {
    this.todos.push(todo);
  }

  removeTodo(todoId) {
    this.todos = this.todos.filter(todo => todo.id !== todoId);
  }

  getTodo(todoId) {
    return this.todos.find(todo => todo.id === todoId);
  }

  updateName(newName) {
    this.name = newName;
  }

  getAllTodos() {
    return this.todos;
  }

  getActiveTodos() {
    return this.todos.filter(todo => !todo.completed);
  }

  getCompletedTodos() {
    return this.todos.filter(todo => todo.completed);
  }

  getTodosByPriority(priority) {
    return this.todos.filter(todo => todo.priority === priority);
  }

  getOverdueTodos() {
    return this.todos.filter(todo => todo.isOverdue());
  }

  getTodosCount() {
    return {
      total: this.todos.length,
      active: this.getActiveTodos().length,
      completed: this.getCompletedTodos().length
    };
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      todos: this.todos.map(todo => todo.toJSON()),
      createdAt: this.createdAt
    };
  }

  static fromJSON(json) {
    const project = new Project(json.name);
    project.id = json.id;
    project.createdAt = json.createdAt;
    project.todos = json.todos.map(todoData => Todo.fromJSON(todoData));
    return project;
  }
}

export default Project;