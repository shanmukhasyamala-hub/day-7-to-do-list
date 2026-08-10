/* =========================================
   TASKFLOW - DAY 7
   Premium JavaScript Todo Application
========================================= */


// =========================================
// STORAGE
// =========================================

const STORAGE_KEY = "taskflow_tasks";

const THEME_KEY = "taskflow_theme";


// =========================================
// TASK DATA
// =========================================

let tasks =
    JSON.parse(
        localStorage.getItem(STORAGE_KEY)
    ) || [];


// =========================================
// APPLICATION STATE
// =========================================

let currentFilter = "all";

let currentCategory = "all";

let searchTerm = "";


// =========================================
// DOM ELEMENTS
// =========================================

const taskForm =
    document.getElementById("taskForm");

const taskInput =
    document.getElementById("taskInput");

const categoryInput =
    document.getElementById("categoryInput");

const priorityInput =
    document.getElementById("priorityInput");

const dueDateInput =
    document.getElementById("dueDateInput");

const taskList =
    document.getElementById("taskList");

const emptyState =
    document.getElementById("emptyState");

const searchInput =
    document.getElementById("searchInput");

const toast =
    document.getElementById("toast");

const themeToggle =
    document.getElementById("themeToggle");

const exportBtn =
    document.getElementById("exportBtn");


// =========================================
// SAVE TASKS
// =========================================

function saveTasks() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    );

}


// =========================================
// TOAST
// =========================================

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(showToast.timeout);

    showToast.timeout =
        setTimeout(() => {

            toast.classList.remove("show");

        }, 2200);

}


// =========================================
// ESCAPE HTML
// Prevents HTML injection
// =========================================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent = value;

    return div.innerHTML;

}


// =========================================
// DATE FORMAT
// =========================================

function formatDate(date) {

    if (!date) return "";

    return new Intl.DateTimeFormat(
        "en-US",
        {
            month: "short",
            day: "numeric"
        }
    ).format(
        new Date(`${date}T00:00:00`)
    );

}


// =========================================
// GET FILTERED TASKS
// =========================================

function getFilteredTasks() {

    return tasks
        .filter(task => {

            // Status filter

            const matchesStatus =
                currentFilter === "all" ||

                (
                    currentFilter === "active" &&
                    !task.completed
                ) ||

                (
                    currentFilter === "completed" &&
                    task.completed
                );


            // Category filter

            const matchesCategory =
                currentCategory === "all" ||

                task.category === currentCategory;


            // Search filter

            const matchesSearch =

                task.title
                    .toLowerCase()
                    .includes(
                        searchTerm.toLowerCase()
                    )

                ||

                task.category
                    .toLowerCase()
                    .includes(
                        searchTerm.toLowerCase()
                    );


            return (
                matchesStatus &&
                matchesCategory &&
                matchesSearch
            );

        })

        .sort(
            (a, b) => {

                // Active tasks first

                if (
                    a.completed !==
                    b.completed
                ) {

                    return (
                        Number(a.completed) -
                        Number(b.completed)
                    );

                }

                // Newest first

                return b.createdAt -
                       a.createdAt;

            }
        );

}


// =========================================
// RENDER TASKS
// =========================================

function renderTasks() {

    const visibleTasks =
        getFilteredTasks();


    taskList.innerHTML = "";


    visibleTasks.forEach(task => {

        const article =
            document.createElement("article");


        article.className =
            "task-item";


        if (task.completed) {

            article.classList.add(
                "completed"
            );

        }


        article.dataset.id =
            task.id;


        article.innerHTML = `

            <button
                class="check-button ${
                    task.completed
                        ? "completed"
                        : ""
                }"
                data-action="toggle"
                aria-label="Complete task">

                ${
                    task.completed
                        ? "✓"
                        : ""
                }

            </button>


            <div class="task-content">

                <div class="task-title">

                    ${escapeHTML(task.title)}

                </div>


                <div class="task-meta">

                    <span class="badge category-badge">

                        ${escapeHTML(task.category)}

                    </span>


                    <span class="badge priority-${task.priority}">

                        ${task.priority}

                    </span>


                    ${
                        task.dueDate

                        ?

                        `
                        <span class="due-date">

                            Due ${formatDate(task.dueDate)}

                        </span>
                        `

                        :

                        ""
                    }

                </div>

            </div>


            <div class="task-actions">

                <button
                    class="action-button"
                    data-action="edit"
                    title="Edit task">

                    ✎

                </button>


                <button
                    class="action-button delete"
                    data-action="delete"
                    title="Delete task">

                    ×

                </button>

            </div>

        `;


        taskList.appendChild(article);

    });


    document.getElementById(
        "visibleCount"
    ).textContent =
        visibleTasks.length;


    updateEmptyState(
        visibleTasks.length
    );

}


// =========================================
// EMPTY STATE
// =========================================

function updateEmptyState(count) {

    if (count > 0) {

        emptyState.style.display =
            "none";

        return;

    }


    emptyState.style.display =
        "block";

}


// =========================================
// UPDATE STATISTICS
// =========================================

function updateStatistics() {

    const total =
        tasks.length;


    const completed =
        tasks.filter(
            task => task.completed
        ).length;


    const pending =
        total - completed;


    const progress =
        total === 0

            ? 0

            : Math.round(
                (completed / total) * 100
            );


    document.getElementById(
        "totalTasks"
    ).textContent =
        total;


    document.getElementById(
        "completedTasks"
    ).textContent =
        completed;


    document.getElementById(
        "pendingTasks"
    ).textContent =
        pending;


    document.getElementById(
        "progressText"
    ).textContent =
        `${progress}%`;


    document.getElementById(
        "progressBar"
    ).style.width =
        `${progress}%`;

}


// =========================================
// COMPLETE TASK
// =========================================

function toggleTask(id) {

    const task =
        tasks.find(
            task => task.id === id
        );


    if (!task) return;


    task.completed =
        !task.completed;


    saveTasks();

    renderTasks();

    updateStatistics();


    showToast(

        task.completed

            ? "Task completed ✓"

            : "Task moved back to active"

    );

}


// =========================================
// DELETE TASK
// =========================================

function deleteTask(id) {

    const task =
        tasks.find(
            task => task.id === id
        );


    if (!task) return;


    tasks =
        tasks.filter(
            task => task.id !== id
        );


    saveTasks();

    renderTasks();

    updateStatistics();


    showToast(
        "Task deleted"
    );

}


// =========================================
// EDIT TASK
// =========================================

function editTask(id) {

    const task =
        tasks.find(
            task => task.id === id
        );


    if (!task) return;


    const newTitle =
        prompt(
            "Edit your task:",
            task.title
        );


    if (newTitle === null) {

        return;

    }


    const cleanedTitle =
        newTitle.trim();


    if (!cleanedTitle) {

        showToast(
            "Task title cannot be empty"
        );

        return;

    }


    task.title =
        cleanedTitle;


    saveTasks();

    renderTasks();


    showToast(
        "Task updated ✓"
    );

}


// =========================================
// ADD TASK
// =========================================

taskForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        const title =
            taskInput.value.trim();


        if (!title) {

            showToast(
                "Please enter a task"
            );

            return;

        }


        const newTask = {

            id:
                crypto.randomUUID(),

            title:
                title,

            category:
                categoryInput.value,

            priority:
                priorityInput.value,

            dueDate:
                dueDateInput.value,

            completed:
                false,

            createdAt:
                Date.now()

        };


        tasks.unshift(
            newTask
        );


        saveTasks();

        renderTasks();

        updateStatistics();


        taskForm.reset();


        priorityInput.value =
            "medium";


        showToast(
            "Task added successfully ✓"
        );


        taskInput.focus();

    }
);


// =========================================
// EVENT DELEGATION
// =========================================

taskList.addEventListener(
    "click",
    function(event) {

        const button =
            event.target.closest(
                "[data-action]"
            );


        if (!button) return;


        const taskElement =
            button.closest(
                ".task-item"
            );


        if (!taskElement) return;


        const id =
            taskElement.dataset.id;


        const action =
            button.dataset.action;


        if (action === "toggle") {

            toggleTask(id);

        }


        if (action === "edit") {

            editTask(id);

        }


        if (action === "delete") {

            deleteTask(id);

        }

    }
);


// =========================================
// STATUS FILTER
// =========================================

document
    .querySelectorAll(".filter")
    .forEach(button => {

        button.addEventListener(
            "click",
            function() {

                document
                    .querySelectorAll(".filter")
                    .forEach(btn =>
                        btn.classList.remove(
                            "active"
                        )
                    );


                this.classList.add(
                    "active"
                );


                currentFilter =
                    this.dataset.filter;


                renderTasks();

            }
        );

    });


// =========================================
// CATEGORY FILTER
// =========================================

document
    .querySelectorAll(".category-filter")
    .forEach(button => {

        button.addEventListener(
            "click",
            function() {

                document
                    .querySelectorAll(
                        ".category-filter"
                    )
                    .forEach(btn =>
                        btn.classList.remove(
                            "active"
                        )
                    );


                this.classList.add(
                    "active"
                );


                currentCategory =
                    this.dataset.category;


                renderTasks();

            }
        );

    });


// =========================================
// SEARCH
// =========================================

searchInput.addEventListener(
    "input",
    function() {

        searchTerm =
            this.value.trim();


        renderTasks();

    }
);


// =========================================
// CLEAR COMPLETED
// =========================================

document
    .getElementById("clearCompleted")
    .addEventListener(
        "click",
        function() {

            const completed =
                tasks.filter(
                    task => task.completed
                );


            if (completed.length === 0) {

                showToast(
                    "No completed tasks"
                );

                return;

            }


            tasks =
                tasks.filter(
                    task => !task.completed
                );


            saveTasks();

            renderTasks();

            updateStatistics();


            showToast(
                `${completed.length} completed task${
                    completed.length > 1
                        ? "s"
                        : ""
                } cleared`
            );

        }
    );


// =========================================
// DARK / LIGHT MODE
// =========================================

themeToggle.addEventListener(
    "click",
    function() {

        document.body.classList.toggle(
            "light"
        );


        const theme =
            document.body.classList.contains(
                "light"
            )

                ? "light"

                : "dark";


        localStorage.setItem(
            THEME_KEY,
            theme
        );


        showToast(
            `${theme === "light"
                ? "Light"
                : "Dark"
            } mode enabled`
        );

    }
);


// =========================================
// LOAD SAVED THEME
// =========================================

const savedTheme =
    localStorage.getItem(
        THEME_KEY
    );


if (savedTheme === "light") {

    document.body.classList.add(
        "light"
    );

}


// =========================================
// EXPORT TASKS
// =========================================

exportBtn.addEventListener(
    "click",
    function() {

        if (tasks.length === 0) {

            showToast(
                "There are no tasks to export"
            );

            return;

        }


        const data =
            JSON.stringify(
                tasks,
                null,
                2
            );


        const blob =
            new Blob(
                [data],
                {
                    type:
                        "application/json"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const link =
            document.createElement(
                "a"
            );


        link.href =
            url;


        link.download =
            "taskflow-tasks.json";


        link.click();


        URL.revokeObjectURL(
            url
        );


        showToast(
            "Tasks exported successfully"
        );

    }
);


// =========================================
// CURRENT DATE
// =========================================

const today =
    new Date();


document.getElementById(
    "currentDay"
).textContent =

    new Intl.DateTimeFormat(
        "en-US",
        {
            weekday: "long"
        }
    ).format(today);


document.getElementById(
    "currentDate"
).textContent =

    new Intl.DateTimeFormat(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    ).format(today);


// =========================================
// INITIAL RENDER
// =========================================

renderTasks();

updateStatistics();