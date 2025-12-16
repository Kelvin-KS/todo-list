import ProjectManager from './projectmanager.js';

class Storage {
  constructor() {
    this.STORAGE_KEY = 'todoAppData';
  }

  save(projectManager) {
    try {
      const data = JSON.stringify(projectManager.toJSON());
      // For this demo, we'll store in memory instead of localStorage
      this._inMemoryStorage = data;
      console.log('Data saved successfully');
      return true;
    } catch (error) {
      console.error('Error saving data:', error);
      return false;
    }
  }

  load() {
    try {
      // For this demo, we'll retrieve from memory instead of localStorage
      const data = this._inMemoryStorage;
      
      if (!data) {
        console.log('No saved data found, creating new ProjectManager');
        return new ProjectManager();
      }
      
      const parsed = JSON.parse(data);
      const projectManager = ProjectManager.fromJSON(parsed);
      console.log('Data loaded successfully');
      return projectManager;
    } catch (error) {
      console.error('Error loading data:', error);
      return new ProjectManager();
    }
  }

  clear() {
    try {
      this._inMemoryStorage = null;
      console.log('Data cleared successfully');
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }

  exportData(projectManager) {
    const data = JSON.stringify(projectManager.toJSON(), null, 2);
    return data;
  }

  importData(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      return ProjectManager.fromJSON(parsed);
    } catch (error) {
      console.error('Error importing data:', error);
      return null;
    }
  }
}

export default Storage;