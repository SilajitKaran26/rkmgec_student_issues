

function setRole(role) {

    const student = role === "student";

    document.getElementById("studentLogin").classList.toggle("hidden", !student);
    document.getElementById("authorityLogin").classList.toggle("hidden", student);

    document.getElementById("studentTab").classList.toggle("active", student);
    document.getElementById("authorityTab").classList.toggle("active", !student);
}

function showRegister() {
    document.getElementById("loginSection").classList.add("hidden");
    document.getElementById("registerSection").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("registerSection").classList.add("hidden");
    document.getElementById("loginSection").classList.remove("hidden");
}

function togglePassword(id, btn) {
    const input = document.getElementById(id);

    if(input.type === "password") {
        input.type = "text";
        btn.textContent = "Hide";
    } else {
        input.type = "password";
        btn.textContent = "Show";
    }
}

// Frontend demonstration only.
// Connect these handlers to your authenticated backend.

function loginStudent(event) {
    event.preventDefault();
    alert("Student login interface is ready. Connect student credential verification to your backend.");
}

function loginAuthority(event) {
    event.preventDefault();
    alert("Authority login interface is ready. Connect secure HOD authentication to your backend.");
}

function registerStudent(event) {
    event.preventDefault();
    alert("Registration form submitted. Connect this form to your student database.");
}
