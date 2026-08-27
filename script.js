// ==========================================
// ADVANCED TODO APPLICATION
// ==========================================


// STORAGE KEY

const STORAGE_KEY = "taskflow_tasks";


// VARIABLES

let tasks =
    JSON.parse(
        localStorage.getItem(STORAGE_KEY)
    ) || [];

let currentFilter = "all";

let editingId = null;


// ==========================================
// ELEMENTS
// ==========================================

const taskInput =
    document.getElementById("taskInput");

const dateInput =
    document.getElementById("dateInput");

const timeInput =
    document.getElementById("timeInput");

const priorityInput =
    document.getElementById("priorityInput");

const categoryInput =
    document.getElementById("categoryInput");

const taskList =
    document.getElementById("taskList");

const searchInput =
    document.getElementById("searchInput");

const modal =
    document.getElementById("modal");


// ==========================================
// TODAY
// ==========================================

document.getElementById("today").textContent =
    new Date().toLocaleDateString(
        undefined,
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );


// ==========================================
// ADD TASK
// ==========================================

document
    .getElementById("addBtn")
    .addEventListener(
        "click",
        addTask
    );


taskInput.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {
            addTask();
        }

    }
);


function addTask() {

    const title =
        taskInput.value.trim();


    if (!title) {

        taskInput.focus();

        return;
    }


    const task = {

        id:
            Date.now(),

        title,

        date:
            dateInput.value,

        time:
            timeInput.value,

        priority:
            priorityInput.value,

        category:
            categoryInput.value,

        completed:
            false,

        createdAt:
            new Date().toISOString()
    };


    tasks.unshift(task);


    saveTasks();

    renderTasks();

    updateStats();


    // Clear form

    taskInput.value = "";

    dateInput.value = "";

    timeInput.value = "";

    priorityInput.value = "medium";

    categoryInput.value = "Personal";


    taskInput.focus();
}


// ==========================================
// SAVE
// ==========================================

function saveTasks() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    );
}


// ==========================================
// RENDER
// ==========================================

function renderTasks() {

    const search =
        searchInput.value
            .toLowerCase()
            .trim();


    let filtered =
        tasks.filter(task => {

            const matchesSearch =
                task.title
                    .toLowerCase()
                    .includes(search);


            if (
                currentFilter === "active"
            ) {

                return (
                    !task.completed &&
                    matchesSearch
                );
            }


            if (
                currentFilter === "completed"
            ) {

                return (
                    task.completed &&
                    matchesSearch
                );
            }


            return matchesSearch;
        });


    taskList.innerHTML = "";


    if (filtered.length === 0) {

        taskList.innerHTML = `

            <div class="empty-state">

                <div>📝</div>

                <h3>No tasks found</h3>

                <p>
                    Add a task or change your filter.
                </p>

            </div>
        `;

        return;
    }


    filtered.forEach(
        task => {

            taskList.appendChild(
                createTaskElement(task)
            );

        }
    );
}


// ==========================================
// CREATE TASK
// ==========================================

function createTaskElement(task) {

    const article =
        document.createElement("article");


    article.className =
        "task" +
        (task.completed
            ? " completed"
            : "");


    article.draggable = true;

    article.dataset.id =
        task.id;


    const overdue =
        isOverdue(task);


    article.innerHTML = `

        <button
            class="check"
            title="Complete task">
        </button>


        <div class="task-content">

            <div class="task-title">
                ${escapeHTML(task.title)}
            </div>


            <div class="task-meta">

                ${
                    task.date
                    ?
                    `<span class="badge">
                        📅 ${formatDate(task.date)}
                    </span>`
                    :
                    ""
                }


                ${
                    task.time
                    ?
                    `<span class="badge">
                        ⏰ ${task.time}
                    </span>`
                    :
                    ""
                }


                <span
                    class="badge priority-${task.priority}">
                    🔥 ${capitalize(task.priority)}
                </span>


                <span class="badge">
                    🏷️ ${task.category}
                </span>


                ${
                    overdue &&
                    !task.completed
                    ?
                    `<span class="badge overdue">
                        ⚠️ Overdue
                    </span>`
                    :
                    ""
                }

            </div>

        </div>


        <div class="task-actions">

            <button
                class="action-btn edit"
                title="Edit">
                ✏️
            </button>

            <button
                class="action-btn delete"
                title="Delete">
                🗑️
            </button>

        </div>

    `;


    // COMPLETE

    article
        .querySelector(".check")
        .addEventListener(
            "click",
            () => toggleTask(task.id)
        );


    // EDIT

    article
        .querySelector(".edit")
        .addEventListener(
            "click",
            () => openEdit(task.id)
        );


    // DELETE

    article
        .querySelector(".delete")
        .addEventListener(
            "click",
            () => deleteTask(task.id)
        );


    // DRAG EVENTS

    article.addEventListener(
        "dragstart",
        handleDragStart
    );


    article.addEventListener(
        "dragover",
        handleDragOver
    );


    article.addEventListener(
        "drop",
        handleDrop
    );


    return article;
}


// ==========================================
// TOGGLE TASK
// ==========================================

function toggleTask(id) {

    tasks =
        tasks.map(task => {

            if (task.id === id) {

                return {
                    ...task,
                    completed:
                        !task.completed
                };
            }

            return task;
        });


    saveTasks();

    renderTasks();

    updateStats();
}


// ==========================================
// DELETE
// ==========================================

function deleteTask(id) {

    const task =
        tasks.find(
            task => task.id === id
        );


    if (
        !confirm(
            `Delete "${task.title}"?`
        )
    ) {
        return;
    }


    tasks =
        tasks.filter(
            task => task.id !== id
        );


    saveTasks();

    renderTasks();

    updateStats();
}


// ==========================================
// EDIT
// ==========================================

function openEdit(id) {

    const task =
        tasks.find(
            task => task.id === id
        );


    if (!task) return;


    editingId = id;


    document.getElementById(
        "editTaskInput"
    ).value = task.title;


    document.getElementById(
        "editDate"
    ).value = task.date;


    document.getElementById(
        "editTime"
    ).value = task.time;


    document.getElementById(
        "editPriority"
    ).value = task.priority;


    document.getElementById(
        "editCategory"
    ).value = task.category;


    modal.classList.add("show");
}


// ==========================================
// SAVE EDIT
// ==========================================

document
    .getElementById("saveEdit")
    .addEventListener(
        "click",
        saveEdit
    );


function saveEdit() {

    const title =
        document.getElementById(
            "editTaskInput"
        ).value.trim();


    if (!title) return;


    tasks =
        tasks.map(task => {

            if (
                task.id === editingId
            ) {

                return {

                    ...task,

                    title,

                    date:
                        document.getElementById(
                            "editDate"
                        ).value,

                    time:
                        document.getElementById(
                            "editTime"
                        ).value,

                    priority:
                        document.getElementById(
                            "editPriority"
                        ).value,

                    category:
                        document.getElementById(
                            "editCategory"
                        ).value
                };
            }

            return task;
        });


    saveTasks();

    renderTasks();

    updateStats();

    closeModal();
}


// ==========================================
// CLOSE MODAL
// ==========================================

function closeModal() {

    modal.classList.remove("show");

    editingId = null;
}


document
    .getElementById("closeModal")
    .addEventListener(
        "click",
        closeModal
    );


document
    .getElementById("cancelEdit")
    .addEventListener(
        "click",
        closeModal
    );


modal.addEventListener(
    "click",
    event => {

        if (
            event.target === modal
        ) {

            closeModal();
        }

    }
);


// ==========================================
// FILTERS
// ==========================================

document
    .querySelectorAll(".filter")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(".filter")
                    .forEach(
                        btn =>
                            btn.classList.remove(
                                "active"
                            )
                    );


                button.classList.add(
                    "active"
                );


                currentFilter =
                    button.dataset.filter;


                renderTasks();
            }
        );

    });


// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener(
    "input",
    renderTasks
);


// ==========================================
// CLEAR COMPLETED
// ==========================================

document
    .getElementById("clearCompleted")
    .addEventListener(
        "click",
        () => {

            const count =
                tasks.filter(
                    task => task.completed
                ).length;


            if (!count) {

                alert(
                    "No completed tasks."
                );

                return;
            }


            if (
                !confirm(
                    `Delete ${count} completed task(s)?`
                )
            ) {
                return;
            }


            tasks =
                tasks.filter(
                    task =>
                        !task.completed
                );


            saveTasks();

            renderTasks();

            updateStats();
        }
    );


// ==========================================
// STATISTICS
// ==========================================

function updateStats() {

    const total =
        tasks.length;


    const completed =
        tasks.filter(
            task => task.completed
        ).length;


    const active =
        total - completed;


    const overdue =
        tasks.filter(
            task =>
                isOverdue(task) &&
                !task.completed
        ).length;


    document.getElementById(
        "totalTasks"
    ).textContent = total;


    document.getElementById(
        "activeTasks"
    ).textContent = active;


    document.getElementById(
        "completedTasks"
    ).textContent = completed;


    document.getElementById(
        "overdueTasks"
    ).textContent = overdue;


    const percentage =
        total === 0
        ? 0
        : Math.round(
            (completed / total) * 100
        );


    document.getElementById(
        "progressBar"
    ).style.width =
        percentage + "%";


    document.getElementById(
        "progressText"
    ).textContent =
        percentage + "%";
}


// ==========================================
// OVERDUE CHECK
// ==========================================

function isOverdue(task) {

    if (!task.date) {
        return false;
    }


    let dateString =
        task.date;


    if (task.time) {

        dateString +=
            "T" + task.time;

    }

    else {

        dateString +=
            "T23:59";
    }


    return new Date(dateString) <
        new Date();
}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(date) {

    return new Date(
        date + "T00:00:00"
    ).toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


// ==========================================
// CAPITALIZE
// ==========================================

function capitalize(value) {

    return value
        .charAt(0)
        .toUpperCase() +
        value.slice(1);
}


// ==========================================
// SECURITY
// ==========================================

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// ==========================================
// DRAG & DROP
// ==========================================

let draggedId = null;


function handleDragStart(event) {

    draggedId =
        Number(
            event.currentTarget.dataset.id
        );
}


function handleDragOver(event) {

    event.preventDefault();
}


function handleDrop(event) {

    event.preventDefault();


    const targetId =
        Number(
            event.currentTarget.dataset.id
        );


    if (
        draggedId === targetId
    ) return;


    const fromIndex =
        tasks.findIndex(
            task =>
                task.id === draggedId
        );


    const toIndex =
        tasks.findIndex(
            task =>
                task.id === targetId
        );


    const [movedTask] =
        tasks.splice(
            fromIndex,
            1
        );


    tasks.splice(
        toIndex,
        0,
        movedTask
    );


    saveTasks();

    renderTasks();
}


// ==========================================
// DARK / LIGHT MODE
// ==========================================

const savedTheme =
    localStorage.getItem(
        "taskflow_theme"
    );


if (savedTheme === "light") {

    document.body.classList.add(
        "light"
    );

    document.getElementById(
        "themeBtn"
    ).textContent = "☀️";
}


document
    .getElementById("themeBtn")
    .addEventListener(
        "click",
        () => {

            document.body.classList.toggle(
                "light"
            );


            const light =
                document.body.classList.contains(
                    "light"
                );


            document.getElementById(
                "themeBtn"
            ).textContent =
                light
                ? "☀️"
                : "🌙";


            localStorage.setItem(
                "taskflow_theme",
                light
                ? "light"
                : "dark"
            );
        }
    );


// ==========================================
// INITIALIZE
// ==========================================

renderTasks();

updateStats();