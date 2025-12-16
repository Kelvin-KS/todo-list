import Project from './project.js'; // matches lowercase filename

class ProjectManager {
  constructor() {
    this.projects = [];
    this.currentProjectId = null;
    this.init();
  }

  init() {
    // Create default project if none exist
    if (this.projects.length === 0) {
      const defaultProject = new Project('My Tasks');
      this.projects.push(defaultProject);
      this.currentProjectId = defaultProject.id;
    }
  }

  addProject(name) {
    const project = new Project(name);
    this.projects.push(project);
    return project;
  }

  removeProject(projectId) {
    if (this.projects.length === 1) {
      console.warn('Cannot delete the last project');
      return false;
    }
    
    this.projects = this.projects.filter(p => p.id !== projectId);
    
    if (this.currentProjectId === projectId) {
      this.currentProjectId = this.projects[0].id;
    }
    
    return true;
  }

  getProject(projectId) {
    return this.projects.find(p => p.id === projectId);
  }

  getCurrentProject() {
    return this.getProject(this.currentProjectId);
  }

  setCurrentProject(projectId) {
    if (this.getProject(projectId)) {
      this.currentProjectId = projectId;
      return true;
    }
    return false;
  }

  getAllProjects() {
    return this.projects;
  }

  getTotalTodosCount() {
    return this.projects.reduce((sum, project) => {
      return sum + project.todos.length;
    }, 0);
  }

  getAllTodos() {
    return this.projects.flatMap(project => project.todos);
  }

  searchTodos(query) {
    const lowerQuery = query.toLowerCase();
    return this.getAllTodos().filter(todo => 
      todo.title.toLowerCase().includes(lowerQuery) ||
      todo.description.toLowerCase().includes(lowerQuery)
    );
  }

  toJSON() {
    return {
      projects: this.projects.map(p => p.toJSON()),
      currentProjectId: this.currentProjectId
    };
  }

  static fromJSON(json) {
    const manager = new ProjectManager();
    manager.projects = json.projects.map(pData => Project.fromJSON(pData));
    manager.currentProjectId = json.currentProjectId;
    return manager;
  }
}

export default ProjectManager;