document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todoForm');
    const todoInput = document.getElementById('todoInput');
    const todoList = document.getElementById('todoList');
    const tasksCount = document.getElementById('tasksCount');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const progressCaption = document.getElementById('progressCaption');
    const frapBtn = document.getElementById('frapBtn');

    let todos = JSON.parse(localStorage.getItem('starbucks_todos')) || [];

    // Initialize
    renderTodos();
    updateProgress();

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = '';
            todoInput.focus();
        }
    });

    clearCompletedBtn.addEventListener('click', () => {
        todos = todos.filter(todo => !todo.completed);
        saveAndRender();
    });

    frapBtn.addEventListener('click', () => {
        todoInput.focus();
    });

    function addTodo(text) {
        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        todos.push(newTodo);
        saveAndRender();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveAndRender();
    }

    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveAndRender();
    }

    function saveAndRender() {
        localStorage.setItem('starbucks_todos', JSON.stringify(todos));
        renderTodos();
        updateProgress();
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete task">
                    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            `;

            // Checkbox event
            const checkbox = li.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => toggleTodo(todo.id));

            // Delete event
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

            todoList.appendChild(li);
        });

        const activeTasks = todos.filter(t => !t.completed).length;
        tasksCount.textContent = `${todos.length} task${todos.length !== 1 ? 's' : ''} (${activeTasks} remaining)`;
        
        // Hide clear button if no completed tasks
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
    }

    function updateProgress() {
        if (todos.length === 0) {
            progressFill.style.width = '0%';
            progressText.textContent = '0%';
            progressCaption.textContent = 'Add some tasks to start earning your reward.';
            return;
        }

        const completedTasks = todos.filter(t => t.completed).length;
        const totalTasks = todos.length;
        const percentage = Math.round((completedTasks / totalTasks) * 100);

        progressFill.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}%`;

        if (percentage === 100) {
            progressCaption.textContent = '✨ All tasks completed! Time for a coffee break.';
        } else if (percentage >= 50) {
            progressCaption.textContent = 'You are halfway there! Keep it up.';
        } else {
            progressCaption.textContent = 'As you complete more tasks...';
        }
    }

    // Helper function to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
