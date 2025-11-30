// Toggle password visibility
function togglePassword() {
    const pass = document.getElementById("regPass");
    const btn = document.getElementById("toggleReg");
    if (pass.type === "password") { pass.type = "text"; btn.textContent = "Hide"; }
    else { pass.type = "password"; btn.textContent = "Show"; }
}

// Register user
function registerUser() {
    const username = document.getElementById("regUser").value.trim();
    const password = document.getElementById("regPass").value.trim();
    const err = document.getElementById("regError");
    err.textContent = "";

    if (username.length < 3) { err.textContent = "Username must be at least 3 characters"; return; }
    if (password.length < 4) { err.textContent = "Password must be at least 4 characters"; return; }

    let users = JSON.parse(localStorage.getItem("studyhub_users") || "[]");
    if (users.some(u => u.username === username)) { err.textContent = "Username already exists"; return; }

    users.push({ username, password });
    localStorage.setItem("studyhub_users", JSON.stringify(users));

    // Auto-login and go to profile page
    localStorage.setItem("loggedInUser", username);
    window.location.href = "profile.html";
}
