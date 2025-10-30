const API_BASE = 'http://localhost:3000';

const API = {
  //list all the tasks
  list: function() {
    return fetch(API_BASE + '/tasks')      
      .then(function(response) {
        return response.json();             
      })
      .catch(function(error) {
        console.log('Error getting tasks:', error);
      });
  },
  // add a new task
  add: function(title) {
    return fetch(API_BASE + '/tasks', {
      method: 'POST',                       
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title }) 
    })
    .then(function(response) {
      return response.json();
    })
    .catch(function(error) {
      console.log('Error adding task:', error);
    });
  },
  //mark task as completed
  complete: function(id) {
    return fetch(API_BASE + '/tasks/' + id, { method: 'PATCH' })
      .then(function(response) {
        return response.json();             
      })
      .catch(function(error) {
        console.log('Error marking task complete:', error);
      });
  }
};

let state = {
  tasks: [],
  filter: 'all'
};

const taskList = document.getElementById('taskList');
const form = document.getElementById('taskForm');
const titleInput = document.getElementById('title');
const errorEl = document.getElementById('error');
const tabs = document.querySelectorAll('.tab');
const emptyEl = document.getElementById('empty');
const statsText = document.getElementById('statsText');

// for validation and saving tasks
form.addEventListener('submit', function(event) {
  event.preventDefault(); 
  const title = titleInput.value.trim();
  if (title === '') {
    showError('Please enter the title.'); // throwing error if title is empty
    return; 
  }

  const alreadyExists = state.tasks.some(function(task) { // for checking duplicates if any
    return task.title.toLowerCase() === title.toLowerCase();
  });

  if (alreadyExists) {
    showError('The title already exists please enter new title.');
    return;
  }

  // once validations pass then send to backend for save
  API.add(title)
    .then(function() {
      titleInput.value = '';
      errorEl.hidden = true;
      refresh();
    })
    .catch(function(err) {
      console.log('Error adding task:', err);
    });
});

// when clicking each tabs display based on task status
for (var i = 0; i < tabs.length; i++) {
  var tab = tabs[i];
  tab.addEventListener('click', function() {
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].setAttribute('aria-selected', 'false');
    }
    this.setAttribute('aria-selected', 'true');
    state.filter = this.getAttribute('data-filter');
    render();
  });
}

// getting list of tasks and update screen
function refresh() {
  API.list()
    .then(function(tasks) {
      state.tasks = tasks;
      render();
    })
    .catch(function(error) {
      console.log('Error loading tasks:', error);
    });
}
refresh();

//show all tasks displaying each tasks title, date & buttons
function render() {
  const tasks = filtered(state.tasks, state.filter);
  taskList.innerHTML = '';
  emptyEl.hidden = tasks.length > 0;

  for (const task of tasks) {
    const li = document.createElement('li');
    li.className = 'task-item';

    const date = new Date(task.createdAt);
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    li.innerHTML = `
      <div>
        <strong>${task.title}</strong>
        <div class="meta">${formattedDate}</div>
      </div>
      <div>
        <span class="meta">${task.status === 'completed' ? 'Completed' : 'Pending'}</span>
        <button>${task.status === 'completed' ? 'Done' : 'Mark Done'}</button>
      </div>
    `;
    const btn = li.querySelector('button');
    if (task.status === 'pending') {
      btn.addEventListener('click', async () => {
        await API.complete(task.id);
        refresh();
      });
    } else {
      btn.disabled = true;
    }

    taskList.appendChild(li);
  }

  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.status === 'completed').length;
  const pending = total - completed;
  statsText.textContent = `${total} total • ${pending} pending • ${completed} completed`;
}

// filter the grid
function filtered(tasks, filter) {
  if (filter === 'all') return tasks;
  return tasks.filter(t => t.status === filter);
}

//displayError if any
function showError(msg) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
}