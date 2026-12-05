
const inputTask = document.querySelector(".todo-input");
const todoContainer = document.querySelector(".todoList");
const saveBtn = document.querySelector(".addBtn");

const currentUserLabel = document.querySelector(".current-user");
const logoutBtn = document.querySelector(".logout-btn");

const adminViewToggle = document.querySelector(".admin-view-toggle");
const personalViewBtn = document.querySelector(".personal-view-btn");
const adminViewBtn = document.querySelector(".admin-view-btn");

const adminPreviewSection = document.querySelector(".admin-preview-section");
const userCards = document.querySelector(".user-cards");
const selectedUserSection = document.querySelector(".selected-user-section");
const selectedUserName = document.querySelector(".selected-user-name");
const backBtn = document.querySelector(".back-btn");

let users = JSON.parse(localStorage.getItem("todoUsers")) || [];
let todos = JSON.parse(localStorage.getItem("todos")) || [];

const currentUserId = localStorage.getItem("currentTodoUser");
const currentUser = users.find((user) => user.id === currentUserId);

let adminView = "personal";
let selectedPreviewUserId = null;

function initializeDashboard() {
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  renderDashboard();
  renderTodos();
}

function saveData() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function renderDashboard() {
  currentUserLabel.textContent = "Welcome, " + currentUser.username;

  adminViewToggle.hidden = currentUser.role !== "admin";

  if (currentUser.role !== "admin") {
    adminView = "personal";
  }
}

function renderUserCards() {
  userCards.innerHTML = "";

  const regularUsers = users.filter((user) => user.role === "user");

  if (regularUsers.length === 0) {
    userCards.textContent = "No registered users yet.";
    return;
  }

  regularUsers.forEach((user) => {
    const card = document.createElement("button");
    card.classList.add("user-card");

    const userTodoCount = todos.filter(
      (todo) => todo.userId === user.id
    ).length;

    card.innerHTML = `
      <h3>${user.username}</h3>
      <p>${userTodoCount} Todos</p>
      <span>View Todos →</span>
    `;

    card.addEventListener("click", () => {
      selectedPreviewUserId = user.id;
      renderTodos();
    });

    userCards.appendChild(card);
  });
}

function renderTodos() {
  todoContainer.innerHTML = "";

  const isAdmin = currentUser.role === "admin";
  const isAdminPreview = isAdmin && adminView === "admin";

  if (isAdminPreview && !selectedPreviewUserId) {
    inputTask.parentElement.hidden = true;
    adminPreviewSection.hidden = false;
    userCards.hidden = false;
    selectedUserSection.hidden = true;

    renderUserCards();
    return;
  }

  if (isAdminPreview && selectedPreviewUserId) {
    const selectedUser = users.find(
      (user) => user.id === selectedPreviewUserId
    );

    if (!selectedUser) {
      selectedPreviewUserId = null;
      renderTodos();
      return;
    }

    inputTask.parentElement.hidden = true;
    adminPreviewSection.hidden = false;
    userCards.hidden = true;
    selectedUserSection.hidden = false;

    selectedUserName.textContent = selectedUser.username + "'s Todos";

    const visibleTodos = todos.filter(
      (todo) => todo.userId === selectedPreviewUserId
    );

    renderTodoItems(visibleTodos, true);
    return;
  }

  adminPreviewSection.hidden = true;
  inputTask.parentElement.hidden = false;

  const visibleTodos = todos.filter(
    (todo) => todo.userId === currentUserId
  );

  renderTodoItems(visibleTodos, false);
}

function renderTodoItems(visibleTodos, readOnly) {
  visibleTodos.forEach((todo) => {
    const li = document.createElement("li");
    const todoText = document.createElement("span");

    todoText.textContent = todo.text;

    if (todo.completed) {
      li.classList.add("completed");
    }

    li.appendChild(todoText);

    if (!readOnly) {
      const btnWrapper = document.createElement("div");

      const doneBtn = document.createElement("button");
      doneBtn.textContent = "Done";
      doneBtn.classList.add("done");

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.classList.add("edit");

      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.classList.add("delete");

      btnWrapper.append(doneBtn, editBtn, delBtn);
      li.appendChild(btnWrapper);

      doneBtn.addEventListener("click", () => {
        if (todo.userId !== currentUserId) return;

        todo.completed = !todo.completed;
        saveData();
        renderTodos();
      });

      editBtn.addEventListener("click", () => {
        if (todo.userId !== currentUserId) return;

        if (editBtn.textContent === "Edit") {
          const editInput = document.createElement("input");
          editInput.type = "text";
          editInput.value = todo.text;

          todoText.replaceWith(editInput);

          editBtn.textContent = "Save";
          editBtn.classList.remove("edit");
          editBtn.classList.add("save");

          editBtn.inputElement = editInput;
        } else {
          const editInput = editBtn.inputElement;
          const newText = editInput.value.trim();

          if (!newText) {
            alert("Todo cannot be empty");
            return;
          }

          if (/\d/.test(newText)) {
            alert("Numbers are not allowed");
            return;
          }

          todo.text = newText;
          saveData();
          renderTodos();
        }
      });

      delBtn.addEventListener("click", () => {
        if (todo.userId !== currentUserId) return;

        if (!confirm("Are you sure you want to delete this task?")) {
          return;
        }

        todos = todos.filter((item) => item.id !== todo.id);

        saveData();
        renderTodos();
      });
    }

    todoContainer.appendChild(li);
  });
}

saveBtn.addEventListener("click", () => {
  if (adminView !== "personal") return;

  const task = inputTask.value.trim();

  if (!task || /\d/.test(task)) {
    alert("Please enter a valid task (no numbers or empty input).");
    inputTask.value = "";
    return;
  }

  const newTodo = {
    id: crypto.randomUUID(),
    userId: currentUserId,
    text: task,
    completed: false,
  };

  todos.push(newTodo);

  inputTask.value = "";
  saveData();
  renderTodos();
});

personalViewBtn.addEventListener("click", () => {
  if (currentUser.role !== "admin") return;

  adminView = "personal";
  selectedPreviewUserId = null;
  renderTodos();
});

adminViewBtn.addEventListener("click", () => {
  if (currentUser.role !== "admin") return;

  adminView = "admin";
  selectedPreviewUserId = null;
  renderTodos();
});

backBtn.addEventListener("click", () => {
  selectedPreviewUserId = null;
  renderTodos();
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("currentTodoUser");
  window.location.href = "login.html";
});

initializeDashboard();
