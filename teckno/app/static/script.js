document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();

    const form = document.getElementById('add-task-form');
    form.addEventListener('submit', addTask);

    const container = document.getElementById('task-container');
    if (container) {
      container.addEventListener('click', handleTaskClick);
    }
  });
  
  function fetchTasks() {
    fetch('/tasks', { headers: { 'Cache-Control': 'no-cache' } })
      .then(response => response.json())
      .then(data => {
        const container = document.getElementById('task-container');
        container.innerHTML = '';
        const fragment = document.createDocumentFragment();
        data.forEach(task => {
          const taskDiv = document.createElement('div');
          taskDiv.className = 'task';
          taskDiv.dataset.id = task.id;
          taskDiv.innerHTML = `
            <h3 class="${task.completed ? 'completed' : ''}">${task.title}</h3>
            <p>${task.description}</p>
            <button data-action="delete" data-id="${task.id}">Delete</button>
            <button data-action="toggle" data-id="${task.id}" data-completed="${task.completed}">
              ${task.completed ? 'Mark Incomplete' : 'Mark Complete'}
            </button>
          `;
          fragment.appendChild(taskDiv);
        });
        container.appendChild(fragment);
      })
      .catch(error => console.error('Error fetching tasks:', error));
  }
  
  function handleTaskClick(event) {
    const target = event.target;
    if (target.tagName !== 'BUTTON') return;
    const action = target.getAttribute('data-action');
    const id = target.getAttribute('data-id');
    if (action === 'delete') {
      deleteTask(id);
    } else if (action === 'toggle') {
      const completed = target.getAttribute('data-completed') === 'true';
      toggleTask(id, completed);
    }
  }
  
  function addTask(event) {
    event.preventDefault();
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-description').value;
  
    fetch('/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      body: JSON.stringify({ title, description })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to add task');
      }
      return response.json();
    })
    .then(() => {
      document.getElementById('task-title').value = '';
      document.getElementById('task-description').value = '';
      fetchTasks();
    })
    .catch(error => console.error(error));
  }
  
  function deleteTask(taskId) {
    fetch(`/tasks/${taskId}`, {
      method: 'DELETE',
      headers: { 'Cache-Control': 'no-cache' }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to delete task');
      }
      fetchTasks();
    })
    .catch(error => console.error(error));
  }
  
  function toggleTask(taskId, currentStatus) {
    fetch(`/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      body: JSON.stringify({ completed: !currentStatus })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to update task');
      }
      return response.json();
    })
    .then(() => fetchTasks())
    .catch(error => console.error(error));
  }
  