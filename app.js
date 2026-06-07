// =====  DOM 元素 =====
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCounter = document.getElementById('taskCounter');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

// ===== 状态 =====
let tasks = JSON.parse(localStorage.getItem('todo-tasks')) || [];
let currentFilter = 'all';

// ===== 工具函数 =====
function saveTasks() {
  localStorage.setItem('todo-tasks', JSON.stringify(tasks));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ===== 渲染 =====
function renderTasks() {
  const filtered = tasks.filter(task => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  taskList.innerHTML = filtered
    .map(
      task => `
    <li class="task-item${task.completed ? ' completed' : ''}" data-id="${task.id}">
      <input
        type="checkbox"
        class="task-checkbox"
        ${task.completed ? 'checked' : ''}
        aria-label="${task.completed ? '取消完成' : '标记完成'}"
      >
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="btn-delete" aria-label="删除任务" title="删除">✕</button>
    </li>
  `
    )
    .join('');

  updateCounter();
  updateClearButton();
}

function updateCounter() {
  const activeCount = tasks.filter(t => !t.completed).length;
  taskCounter.textContent = `${activeCount} 项任务`;
}

function updateClearButton() {
  const hasCompleted = tasks.some(t => t.completed);
  clearCompletedBtn.disabled = !hasCompleted;
}

// 防止 XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== 操作 =====
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  tasks.unshift({
    id: generateId(),
    text: trimmed,
    completed: false,
  });

  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
}

function setFilter(filter) {
  currentFilter = filter;

  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });

  renderTasks();
}

// ===== 事件监听 =====
addBtn.addEventListener('click', () => addTask(taskInput.value));

taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask(taskInput.value);
});

taskList.addEventListener('click', e => {
  const li = e.target.closest('.task-item');
  if (!li) return;

  const id = li.dataset.id;

  if (e.target.classList.contains('btn-delete')) {
    deleteTask(id);
  } else if (e.target.classList.contains('task-checkbox')) {
    toggleTask(id);
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// ===== 初始渲染 =====
renderTasks();
