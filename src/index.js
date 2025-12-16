import Storage from './storage.js';
import Renderer from './renderer.js';
import './styles.css'; 

// Initialize the app
const storageInstance = new Storage();                  // instance of Storage
const projectManager = storageInstance.load();          // load saved projects
const renderer = new Renderer(projectManager, storageInstance); // instance of Renderer

// Make renderer globally accessible for inline event handlers
window.renderer = renderer;

// Initial render
renderer.render();

console.log('To-Do List App initialized successfully!');