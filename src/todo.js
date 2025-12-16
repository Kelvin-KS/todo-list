import Priority from './priority.js';

class Todo {
  constructor(title, description = '', dueDate = null, priority = Priority.LOW) {
    this.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.title = title;
    this.description = description;
    this.dueDate = dueDate;
    this.priority = priority;
    this.completed = false;
    this.createdAt = new Date().toISOString();
  }

  toggleComplete() {
    this.completed = !this.completed;
  }

  updateTitle(newTitle) {
    this.title = newTitle;
  }

  updateDescription(newDesc) {
    this.description = newDesc;
  }

  updateDueDate(newDate) {
    this.dueDate = newDate;
  }

  updatePriority(newPriority) {
    if (Object.values(Priority).includes(newPriority)) {
      this.priority = newPriority;
    }
  }

  isOverdue() {
    if (!this.dueDate || this.completed) return false;
    return new Date(this.dueDate) < new Date();
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      dueDate: this.dueDate,
      priority: this.priority,
      completed: this.completed,
      createdAt: this.createdAt
    };
  }

  static fromJSON(json) {
    const todo = new Todo(json.title, json.description, json.dueDate, json.priority);
    todo.id = json.id;
    todo.completed = json.completed;
    todo.createdAt = json.createdAt;
    return todo;
  }
}

export default Todo;