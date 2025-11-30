document.getElementById("photo").addEventListener("change", function () {
    const reader = new FileReader();
    reader.onload = () => { document.getElementById("preview").src = reader.result; };
    reader.readAsDataURL(this.files[0]);
});

function saveProfile() {
    const fullname = document.getElementById("fullname").value.trim();
    const dept = document.getElementById("dept").value;
    const year = document.getElementById("year").value;
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const photo = document.getElementById("preview").src;

    const username = localStorage.getItem("loggedInUser");
    if (!username) { alert("Login first!"); window.location.href = "login.html"; return; }

    const profile = { fullname, dept, year, phone, email, photo };
    localStorage.setItem("profile_" + username, JSON.stringify(profile));

    alert("Profile saved!");
    window.location.href = "index.html";
}
