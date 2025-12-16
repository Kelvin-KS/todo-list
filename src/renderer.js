import Todo from './todo.js';
import Priority from './priority.js';

class Renderer {
  constructor(projectManager, storage) {
    this.projectManager = projectManager;
    this.storage = storage;
    this.initEventListeners();
  }

  initEventListeners() {
    // Add todo form
    document.getElementById('add-todo-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleAddTodo();
    });

    // Add project button
    document.getElementById('add-project-btn').addEventListener('click', () => {
      this.handleAddProject();
    });

    // Search input
    document.getElementById('search-input').addEventListener('input', (e) => {
      this.handleSearch(e.target.value);
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.handleFilter(e.target.dataset.filter);
      });
    });
  }

  handleAddTodo() {
    const titleInput = document.getElementById('todo-title');
    const descInput = document.getElementById('todo-desc');
    const dateInput = document.getElementById('todo-date');
    const prioritySelect = document.getElementById('todo-priority');

    const title = titleInput.value.trim();
    if (!title) return;

    const todo = new Todo(
      title,
      descInput.value.trim(),
      dateInput.value || null,
      prioritySelect.value
    );

    const currentProject = this.projectManager.getCurrentProject();
    currentProject.addTodo(todo);

    this.storage.save(this.projectManager);
    this.renderTodos();

    // Clear form
    titleInput.value = '';
    descInput.value = '';
    dateInput.value = '';
    prioritySelect.value = Priority.LOW;
  }

  handleAddProject() {
    const name = prompt('Enter project name:');
    if (name && name.trim()) {
      const project = this.projectManager.addProject(name.trim());
      this.projectManager.setCurrentProject(project.id);
      this.storage.save(this.projectManager);
      this.renderProjects();
      this.renderTodos();
    }
  }

  handleDeleteProject(projectId) {
    if (confirm('Are you sure you want to delete this project?')) {
      if (this.projectManager.removeProject(projectId)) {
        this.storage.save(this.projectManager);
        this.renderProjects();
        this.renderTodos();
      }
    }
  }

  handleSwitchProject(projectId) {
    this.projectManager.setCurrentProject(projectId);
    this.storage.save(this.projectManager);
    this.renderProjects();
    this.renderTodos();
  }

  handleToggleTodo(todoId) {
    const currentProject = this.projectManager.getCurrentProject();
    const todo = currentProject.getTodo(todoId);
    if (todo) {
      todo.toggleComplete();
      this.storage.save(this.projectManager);
      this.renderTodos();
    }
  }

  handleDeleteTodo(todoId) {
    if (confirm('Delete this todo?')) {
      const currentProject = this.projectManager.getCurrentProject();
      currentProject.removeTodo(todoId);
      this.storage.save(this.projectManager);
      this.renderTodos();
    }
  }

  handleEditTodo(todoId) {
    const currentProject = this.projectManager.getCurrentProject();
    const todo = currentProject.getTodo(todoId);
    if (!todo) return;

    const newTitle = prompt('Edit title:', todo.title);
    if (newTitle !== null && newTitle.trim()) {
      todo.updateTitle(newTitle.trim());
      this.storage.save(this.projectManager);
      this.renderTodos();
    }
  }

  handleSearch(query) {
    if (!query.trim()) {
      this.renderTodos();
      return;
    }

    const results = this.projectManager.searchTodos(query);
    this.renderTodosList(results);
  }

  handleFilter(filter) {
    const currentProject = this.projectManager.getCurrentProject();
    let todos;

    switch(filter) {
      case 'active':
        todos = currentProject.getActiveTodos();
        break;
      case 'completed':
        todos = currentProject.getCompletedTodos();
        break;
      case 'overdue':
        todos = currentProject.getOverdueTodos();
        break;
      default:
        todos = currentProject.getAllTodos();
    }

    this.renderTodosList(todos);

    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
  }

  renderProjects() {
    const projectsList = document.getElementById('projects-list');
    const projects = this.projectManager.getAllProjects();
    const currentProjectId = this.projectManager.currentProjectId;

    projectsList.innerHTML = projects.map(project => {
      const count = project.getTodosCount();
      const isActive = project.id === currentProjectId;
      
      return `
        <div class="project-item ${isActive ? 'active' : ''}" data-id="${project.id}">
          <div class="project-info" onclick="renderer.handleSwitchProject('${project.id}')">
            <span class="project-name">${this.escapeHtml(project.name)}</span>
            <span class="project-count">${count.active}</span>
          </div>
          ${projects.length > 1 ? `
            <button class="delete-project-btn" onclick="renderer.handleDeleteProject('${project.id}')">&times;</button>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  renderTodos() {
    const currentProject = this.projectManager.getCurrentProject();
    const todos = currentProject.getAllTodos();
    this.renderTodosList(todos);
    this.updateStats();
  }

  renderTodosList(todos) {
    const todosList = document.getElementById('todos-list');
    
    if (todos.length === 0) {
      todosList.innerHTML = '<div class="empty-state">No todos yet. Add one above!</div>';
      return;
    }

    todosList.innerHTML = todos.map(todo => {
      const overdueClass = todo.isOverdue() ? 'overdue' : '';
      const completedClass = todo.completed ? 'completed' : '';
      
      return `
        <div class="todo-item ${completedClass} ${overdueClass}" data-id="${todo.id}">
          <input 
            type="checkbox" 
            class="todo-checkbox" 
            ${todo.completed ? 'checked' : ''}
            onchange="renderer.handleToggleTodo('${todo.id}')"
          />
          <div class="todo-content">
            <div class="todo-header">
              <h3 class="todo-title">${this.escapeHtml(todo.title)}</h3>
              <span class="todo-priority priority-${todo.priority}">${todo.priority}</span>
            </div>
            ${todo.description ? `<p class="todo-desc">${this.escapeHtml(todo.description)}</p>` : ''}
            ${todo.dueDate ? `<div class="todo-date">📅 ${new Date(todo.dueDate).toLocaleDateString()}</div>` : ''}
          </div>
          <div class="todo-actions">
            <button class="edit-btn" onclick="renderer.handleEditTodo('${todo.id}')">✏️</button>
            <button class="delete-btn" onclick="renderer.handleDeleteTodo('${todo.id}')">🗑️</button>
          </div>
        </div>
      `;
    }).join('');
  }

  updateStats() {
    const currentProject = this.projectManager.getCurrentProject();
    const count = currentProject.getTodosCount();
    
    document.getElementById('stat-total').textContent = count.total;
    document.getElementById('stat-active').textContent = count.active;
    document.getElementById('stat-completed').textContent = count.completed;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  render() {
    this.renderProjects();
    this.renderTodos();
  }
}

export default Renderer;