// Project Management Suite - Kanban Board Logic
const columns = [
    { id: 'backlog', title: '📋 Backlog', color: '#7878a0' },
    { id: 'todo', title: '📝 To Do', color: '#6d28d9' },
    { id: 'progress', title: '🔄 In Progress', color: '#f59e0b' },
    { id: 'review', title: '👀 Review', color: '#06b6d4' },
    { id: 'done', title: '✅ Done', color: '#10b981' },
];

let tasks = [
    { id: 1, title: 'Design new homepage layout', desc: 'Create wireframes and high-fidelity mockups for the homepage redesign', priority: 'high', tags: ['design', 'ui'], assignee: { name: 'H', color: '#7c3aed' }, column: 'progress', due: '2025-03-01', comments: 5 },
    { id: 2, title: 'Implement authentication flow', desc: 'Set up JWT-based auth with login, register, and password reset', priority: 'high', tags: ['backend', 'security'], assignee: { name: 'A', color: '#06b6d4' }, column: 'progress', due: '2025-03-05', comments: 3 },
    { id: 3, title: 'Create component library', desc: 'Build reusable UI components with Storybook documentation', priority: 'medium', tags: ['frontend', 'ui'], assignee: { name: 'S', color: '#ec4899' }, column: 'todo', due: '2025-03-10', comments: 8 },
    { id: 4, title: 'API documentation', desc: 'Write comprehensive API docs using OpenAPI specification', priority: 'low', tags: ['docs'], assignee: { name: 'M', color: '#10b981' }, column: 'todo', due: '2025-03-15', comments: 2 },
    { id: 5, title: 'Set up CI/CD pipeline', desc: 'Configure GitHub Actions for automated testing and deployment', priority: 'medium', tags: ['devops'], assignee: { name: 'A', color: '#06b6d4' }, column: 'backlog', due: '2025-03-20', comments: 1 },
    { id: 6, title: 'Database schema design', desc: 'Design and implement the PostgreSQL database schema', priority: 'high', tags: ['backend', 'db'], assignee: { name: 'H', color: '#7c3aed' }, column: 'review', due: '2025-02-28', comments: 6 },
    { id: 7, title: 'Mobile responsive design', desc: 'Ensure all pages are fully responsive on mobile devices', priority: 'medium', tags: ['frontend', 'mobile'], assignee: { name: 'S', color: '#ec4899' }, column: 'backlog', due: '2025-03-25', comments: 0 },
    { id: 8, title: 'Logo redesign', desc: 'Create new brand identity and logo variations', priority: 'low', tags: ['design', 'branding'], assignee: { name: 'M', color: '#10b981' }, column: 'done', due: '2025-02-20', comments: 12 },
    { id: 9, title: 'Performance optimization', desc: 'Optimize bundle size, lazy loading, and image compression', priority: 'medium', tags: ['frontend', 'perf'], assignee: { name: 'H', color: '#7c3aed' }, column: 'backlog', due: '2025-03-30', comments: 4 },
    { id: 10, title: 'User testing session', desc: 'Conduct usability testing with 10 participants', priority: 'low', tags: ['ux', 'research'], assignee: { name: 'S', color: '#ec4899' }, column: 'todo', due: '2025-03-08', comments: 7 },
    { id: 11, title: 'Dark mode implementation', desc: 'Add dark mode toggle with system preference detection', priority: 'medium', tags: ['frontend', 'ui'], assignee: { name: 'A', color: '#06b6d4' }, column: 'done', due: '2025-02-25', comments: 3 },
    { id: 12, title: 'Analytics integration', desc: 'Set up Google Analytics 4 and custom event tracking', priority: 'low', tags: ['analytics'], assignee: { name: 'M', color: '#10b981' }, column: 'review', due: '2025-03-12', comments: 2 },
];

let draggedTask = null;
let nextId = 13;

function renderBoard() {
    const board = document.getElementById('board');
    board.innerHTML = columns.map(col => {
        const colTasks = tasks.filter(t => t.column === col.id);
        return `
        <div class="column" data-column="${col.id}">
            <div class="column-header">
                <div class="column-title">${col.title} <span class="column-count">${colTasks.length}</span></div>
            </div>
            <div class="column-body" ondragover="handleDragOver(event)" ondrop="handleDrop(event, '${col.id}')">
                ${colTasks.map(t => renderTaskCard(t)).join('')}
                <div class="drop-zone" ondragover="handleDragOver(event)" ondrop="handleDrop(event, '${col.id}')"></div>
            </div>
        </div>`;
    }).join('');
}

function renderTaskCard(t) {
    return `
    <div class="task-card" draggable="true" data-id="${t.id}"
        ondragstart="handleDragStart(event, ${t.id})" ondragend="handleDragEnd(event)">
        <div class="task-priority ${t.priority}"></div>
        <div class="task-title">${t.title}</div>
        <div class="task-desc">${t.desc}</div>
        <div class="task-tags">${t.tags.map(tag => `<span class="task-tag">${tag}</span>`).join('')}</div>
        <div class="task-footer">
            <div class="task-assignee" style="background:${t.assignee.color}">${t.assignee.name}</div>
            <div class="task-due">📅 ${new Date(t.due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
            <div class="task-comments">💬 ${t.comments}</div>
        </div>
    </div>`;
}

// Drag and Drop
function handleDragStart(e, id) {
    draggedTask = id;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    document.querySelectorAll('.drop-zone').forEach(z => z.classList.remove('active'));
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const dropZone = e.target.closest('.drop-zone') || e.target.closest('.column-body');
    if (dropZone) {
        document.querySelectorAll('.drop-zone').forEach(z => z.classList.remove('active'));
        const zone = dropZone.querySelector('.drop-zone') || dropZone;
        if (zone.classList.contains('drop-zone')) zone.classList.add('active');
    }
}

function handleDrop(e, columnId) {
    e.preventDefault();
    if (draggedTask) {
        const task = tasks.find(t => t.id === draggedTask);
        if (task) {
            task.column = columnId;
            renderBoard();
            updateProgress();
        }
        draggedTask = null;
    }
}

function updateProgress() {
    const done = tasks.filter(t => t.column === 'done').length;
    const percent = Math.round((done / tasks.length) * 100);
    document.querySelector('.progress-bar').style.width = percent + '%';
    document.querySelector('.header-meta').innerHTML = `<span class="status-dot"></span> Active · ${tasks.length} tasks · ${percent}% complete`;
}

// Modal
function openNewTask() {
    document.getElementById('modalOverlay').classList.add('active');
    document.getElementById('taskTitle').focus();
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
}

function createTask() {
    const title = document.getElementById('taskTitle').value.trim();
    if (!title) return;
    const task = {
        id: nextId++,
        title,
        desc: document.getElementById('taskDesc').value || 'No description',
        priority: document.getElementById('taskPriority').value,
        tags: document.getElementById('taskTags').value.split(',').map(t => t.trim()).filter(Boolean),
        assignee: { name: 'H', color: '#7c3aed' },
        column: 'todo',
        due: document.getElementById('taskDue').value || '2025-03-30',
        comments: 0,
    };
    tasks.push(task);
    renderBoard();
    updateProgress();
    closeModal();
    // Clear form
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDesc').value = '';
    document.getElementById('taskTags').value = '';
}

// Init
renderBoard();
