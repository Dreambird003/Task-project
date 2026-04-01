document.addEventListener('DOMContentLoaded', () => {
    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    // DOM Elements
    const taskForm = document.getElementById('taskForm');
    const taskInput = document.getElementById('taskInput');
    const taskList = document.getElementById('taskList');
    const taskCount = document.getElementById('taskCount');
    const filters = document.getElementById('filters');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');

    // Templates
    const checkIconSVG = document.getElementById('check-icon').innerHTML;
    const trashIconSVG = document.getElementById('trash-icon').innerHTML;

    // Initialize
    renderTasks();

    // Event Listeners
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(taskInput.value.trim());
    });

    filters.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-btn')) {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderTasks();
        }
    });

    clearCompletedBtn.addEventListener('click', () => {
        const completedTasks = tasks.filter(t => t.completed);
        if(completedTasks.length > 0) {
            // Add exit animation to completed DOM elements
            completedTasks.forEach(task => {
                const li = document.getElementById(`task-${task.id}`);
                if (li) li.classList.add('exiting');
            });
            
            setTimeout(() => {
                tasks = tasks.filter(task => !task.completed);
                saveAndRender();
            }, 300); // Wait for animation
        }
    });

    // Core Functions
    function addTask(text) {
        if (!text) return;
        
        const newTask = {
            id: Date.now().toString(),
            text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        taskInput.value = '';
        saveAndRender();
        
        // Ensure new item is visible by scrolling to bottom if needed
        setTimeout(() => {
            const listContainer = document.querySelector('.task-list-container');
            listContainer.scrollTop = listContainer.scrollHeight;
        }, 50);
    }

    function toggleTask(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveAndRender();
        }
    }

    function deleteTask(id) {
        const li = document.getElementById(`task-${id}`);
        if(li) {
            li.classList.add('exiting');
            setTimeout(() => {
                tasks = tasks.filter(t => t.id === id);
                saveAndRender();
            }, 300); // Wait for animation
        } else {
            tasks = tasks.filter(t => t.id === id);
            saveAndRender();
        }
    }

    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }

    function renderTasks() {
        // Filter tasks
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        // Update count
        const activeCount = tasks.filter(t => !t.completed).length;
        taskCount.textContent = `${activeCount} active task${activeCount !== 1 ? 's' : ''}`;

        // Render list
        taskList.innerHTML = '';
        
        if (filteredTasks.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.textContent = currentFilter === 'all' 
                ? 'No tasks yet. Add one above!' 
                : `No ${currentFilter} tasks.`;
            taskList.appendChild(emptyState);
            return;
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.id = `task-${task.id}`;
            if (task.completed) li.classList.add('completed');
            
            // Checkbox
            const checkbox = document.createElement('div');
            checkbox.className = 'checkbox';
            checkbox.innerHTML = checkIconSVG;
            checkbox.addEventListener('click', () => toggleTask(task.id));
            
            // Text
            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = task.text;
            
            // Delete Btn
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = trashIconSVG;
            deleteBtn.setAttribute('aria-label', 'Delete task');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            
            li.appendChild(checkbox);
            li.appendChild(span);
            li.appendChild(deleteBtn);
            
            taskList.appendChild(li);
        });
    }
});
