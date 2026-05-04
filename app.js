// State Management
let state = {
    tasks: [],
    filter: 'all'
};

// Selectors
let taskGrid, emptyState, addTaskBtn, taskModal, modalBody, modalClose, filterBtns;

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded');
    
    // Initialize Selectors
    taskGrid = document.getElementById('task-grid');
    emptyState = document.getElementById('empty-state');
    addTaskBtn = document.getElementById('add-task-btn');
    taskModal = document.getElementById('task-modal');
    modalBody = document.getElementById('modal-body');
    modalClose = document.querySelector('.modal-close');
    filterBtns = document.querySelectorAll('.filter-btn');

    if (!addTaskBtn) console.error('Add Task Button not found!');
    if (!taskModal) console.error('Task Modal not found!');

    // Load and Render
    loadTasks();
    renderTasks();

    // Event Listeners
    addTaskBtn.addEventListener('click', () => {
        console.log('Add Task Button Clicked');
        showTaskForm();
    });

    modalClose.addEventListener('click', () => {
        console.log('Modal Close Clicked');
        closeModal();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            console.log('Filter Clicked:', btn.dataset.filter);
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.filter = btn.dataset.filter;
            renderTasks();
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            console.log('Overlay Clicked');
            closeModal();
        }
    });
});

// Load from Local Storage
function loadTasks() {
    const savedTasks = localStorage.getItem('nebula_tasks');
    if (savedTasks) {
        state.tasks = JSON.parse(savedTasks);
    }
}

// Save to Local Storage
function saveTasks() {
    localStorage.setItem('nebula_tasks', JSON.stringify(state.tasks));
}

// Render Tasks
function renderTasks() {
    const filteredTasks = state.tasks.filter(task => {
        if (state.filter === 'all') return true;
        return task.status === state.filter;
    });

    taskGrid.innerHTML = '';

    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        filteredTasks.forEach(task => {
            const card = createTaskCard(task);
            taskGrid.appendChild(card);
        });
    }
}

function createTaskCard(task) {
    const div = document.createElement('div');
    div.className = 'task-card';
    div.onclick = () => showTaskDetail(task.id);

    const statusMap = {
        'pending': '대기',
        'in-progress': '진행',
        'completed': '완료'
    };

    div.innerHTML = `
        <span class="status-badge badge-${task.status}">${statusMap[task.status]}</span>
        <h3>${task.title}</h3>
        <p>${task.description || '내용 없음'}</p>
        <div class="task-footer">
            <span>📅 ${task.dueDate || '기한 없음'}</span>
        </div>
    `;
    return div;
}

// Modal Logic
function openModal(content) {
    modalBody.innerHTML = content;
    taskModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    taskModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// CRUD Operations
function showTaskForm(taskId = null) {
    const task = taskId ? state.tasks.find(t => t.id === taskId) : null;
    const isEdit = !!task;

    const content = `
        <h2>${isEdit ? '할 일 수정' : '새로운 할 일'}</h2>
        <form id="task-form">
            <div class="form-group">
                <label for="title">제목 (필수)</label>
                <input type="text" id="title" class="form-control" value="${isEdit ? task.title : ''}" required>
            </div>
            <div class="form-group">
                <label for="description">상세 내용</label>
                <textarea id="description" class="form-control">${isEdit ? task.description : ''}</textarea>
            </div>
            <div class="form-group">
                <label for="dueDate">마감일</label>
                <input type="date" id="dueDate" class="form-control" value="${isEdit ? task.dueDate : ''}">
            </div>
            <div class="form-group">
                <label for="status">상태</label>
                <select id="status" class="form-control">
                    <option value="pending" ${isEdit && task.status === 'pending' ? 'selected' : ''}>대기</option>
                    <option value="in-progress" ${isEdit && task.status === 'in-progress' ? 'selected' : ''}>진행</option>
                    <option value="completed" ${isEdit && task.status === 'completed' ? 'selected' : ''}>완료</option>
                </select>
            </div>
            <div class="modal-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">취소</button>
                <button type="submit" class="btn btn-primary">${isEdit ? '저장하기' : '추가하기'}</button>
            </div>
        </form>
    `;

    openModal(content);

    document.getElementById('task-form').onsubmit = (e) => {
        e.preventDefault();
        const formData = {
            title: document.getElementById('title').value.trim(),
            description: document.getElementById('description').value.trim(),
            dueDate: document.getElementById('dueDate').value,
            status: document.getElementById('status').value
        };

        if (!formData.title) return alert('제목을 입력해주세요.');

        if (isEdit) {
            updateTask(taskId, formData);
        } else {
            createTask(formData);
        }
        closeModal();
    };
}

function createTask(data) {
    const newTask = {
        id: Date.now().toString(),
        ...data,
        createdAt: new Date().toISOString()
    };
    state.tasks.unshift(newTask);
    saveTasks();
    renderTasks();
}

function showTaskDetail(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    const statusMap = {
        'pending': '대기',
        'in-progress': '진행',
        'completed': '완료'
    };

    const content = `
        <div class="task-detail">
            <span class="status-badge badge-${task.status}">${statusMap[task.status]}</span>
            <h2>${task.title}</h2>
            <div class="detail-meta">
                <span>📅 마감일: ${task.dueDate || '기한 없음'}</span>
                <span>🕒 작성일: ${new Date(task.createdAt).toLocaleDateString()}</span>
            </div>
            <div class="detail-description">${task.description || '내용이 없습니다.'}</div>
            <div class="modal-actions">
                <button class="btn btn-danger" onclick="deleteTask('${task.id}')">삭제</button>
                <button class="btn btn-secondary" onclick="showTaskForm('${task.id}')">수정</button>
                <button class="btn btn-primary" onclick="closeModal()">확인</button>
            </div>
        </div>
    `;
    openModal(content);
}

function updateTask(id, data) {
    state.tasks = state.tasks.map(task => 
        task.id === id ? { ...task, ...data } : task
    );
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        state.tasks = state.tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        closeModal();
    }
}

// Event Listeners
addTaskBtn.onclick = () => showTaskForm();

filterBtns.forEach(btn => {
    btn.onclick = () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.filter = btn.dataset.filter;
        renderTasks();
    };
});
