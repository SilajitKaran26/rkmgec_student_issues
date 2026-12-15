 
// RECIPIENT DROPDOWN LOGIC

const recipient = document.getElementById("recipient");

const departmentGroup =
    document.getElementById("departmentGroup");

const department =
    document.getElementById("department");


recipient.addEventListener("change", function() {

    if (this.value === "Departmental HOD") {

        departmentGroup.classList.remove("hidden");
        department.required = true;

    } else {

        departmentGroup.classList.add("hidden");
        department.required = false;
        department.value = "";

    }

});


// CONTACT FORM VALIDATION

const contactForm = document.getElementById("contactForm");

const formMessage = document.getElementById("formMessage");

contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
    }

    // Frontend demonstration only.
    // Connect to backend/email service to deliver messages.

    formMessage.className = "form-message success";

    formMessage.textContent =
        "Your form is valid. Connect the backend to send your message.";

});
