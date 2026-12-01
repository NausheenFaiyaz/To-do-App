let users = JSON.parse(localStorage.getItem("todoUsers")) || [];

function createAdmin() {
  let admin = users.find((user) => user.role === "admin");
  if (!admin) {
    admin = {
      id: crypto.randomUUID(),
      username: "Admin",
      email: "admin@gmail.com",
      password: "admin123",
      role: "admin",
    };
    users.push(admin);
  }
  localStorage.setItem("todoUsers", JSON.stringify(users));
}
createAdmin();

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const username = document.querySelector("#username").value.trim();
    const email = document
      .querySelector("#registerEmail")
      .value.trim()
      .toLowerCase();
    const password = document.querySelector("#registerPassword").value;
    const confirmPassword = document.querySelector("#confirmPassword").value;
    const message = document.querySelector("#registerMessage");

    if (password !== confirmPassword) {
      message.textContent = "Passwords do not match";
      return;
    }

    const emailExists = users.some(
      (user) => user.email.toLowerCase() === email,
    );
    if (emailExists) {
      message.textContent = "User with this email already exists";
      return;
    }

    const newUser = {
      id: crypto.randomUUID(),
      username: username,
      email: email,
      password: password,
      role: "user",
    };
    users.push(newUser);
    localStorage.setItem("todoUsers", JSON.stringify(users));
    alert("Registration successful! Please login.");
    window.location.href = "login.html";
  });
}

const loginForm = document.querySelector("#loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document
      .querySelector("#loginEmail")
      .value.trim()
      .toLowerCase();
    const password = document.querySelector("#loginPassword").value;
    const message = document.querySelector("#loginMessage");

    const loggedInUser = users.find(
      (user) =>
        user.email.toLowerCase() === email && user.password === password,
    );

    if (!loggedInUser) {
      message.textContent = "Invalid email or password!";
      return;
    }

    localStorage.setItem("currentTodoUser", loggedInUser.id);
    window.location.href = "dashboard.html";
  });
}
