// Toggle password visibility
function togglePassword() {
    const pass = document.getElementById("loginPass");
    const btn = document.getElementById("toggleLogin");
    if (pass.type === "password") { pass.type = "text"; btn.textContent = "Hide"; }
    else { pass.type = "password"; btn.textContent = "Show"; }
}

// Login function
function login() {
    const username = document.getElementById("loginUser").value.trim();
    const password = document.getElementById("loginPass").value.trim();
    const err = document.getElementById("loginError");
    err.textContent = "";

    if (!username || !password) { err.textContent = "Enter username and password"; return; }

    const users = JSON.parse(localStorage.getItem("studyhub_users") || "[]");
    const match = users.find(u => u.username === username && u.password === password);

    if (!match) { err.textContent = "Invalid username or password"; return; }

    localStorage.setItem("loggedInUser", username);
    // Check if profile exists
    if (!localStorage.getItem("profile_" + username)) { window.location.href = "profile.html"; }
    else { window.location.href = "index.html"; }
}
