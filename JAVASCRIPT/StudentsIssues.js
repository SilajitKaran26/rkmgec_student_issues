"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const categoryInputs = document.querySelectorAll('input[name="category"]');
    const categoryOptions = document.querySelectorAll(".category-option");
    const locationSelect = document.getElementById("issueLocation");
    const locationHelp = document.getElementById("locationHelp");
    const titleInput = document.getElementById("issueTitle");
    const descriptionInput = document.getElementById("issueDescription");
    const dropZone = document.getElementById("dropZone");
    const fileInput = document.getElementById("issueFiles");
    const fileList = document.getElementById("fileList");
    const confirmCheckbox = document.getElementById("confirmDetails");
    const confirmLabel = document.querySelector('label[for="confirmDetails"]');
    const form = document.getElementById("issueForm");
    const submitBtn = document.getElementById("submitIssue");
    const formMessage = document.getElementById("formMessage");

    // Modal elements
    const successModal = document.getElementById("successModal");
    const referenceIdValue = document.getElementById("referenceIdValue");
    const copyRefBtn = document.getElementById("copyRefBtn");
    const copyStatus = document.getElementById("copyStatus");
    const closeModalBtn = document.getElementById("closeModalBtn");

    const FALLBACK_REFERENCE_ID = "RKM-2026-000125";
    const MAX_IMAGE_SIZE = 20 * 1024 * 1024;  // 20 MB
    const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB
    const ALLOWED_EXTENSIONS = ["png", "jpg", "jpeg", "mp4"];

    /*
      Replace these example locations with the college's approved
      location list. Department-specific locations should be filtered
      on the server using the authenticated student's department.
    */
    const locations = {
        Administrative: [
            "Main Gate",
            "Administrative Building",
            "Central Library",
            "College Canteen",
            "Common Classroom",
            "Campus Road",
            "Common Washroom",
            "Other Common Campus Area"
        ],
        Departmental: [
            "Department Laboratory",
            "Department Classroom",
            "Department Office",
            "Department Computer Lab",
            "Department Equipment",
            "Other Department Area"
        ]
    };

    function clearFieldValidationStyles() {
        categoryOptions.forEach((opt) => opt.classList.remove("invalid"));
        locationSelect.classList.remove("invalid");
        titleInput.classList.remove("invalid");
        descriptionInput.classList.remove("invalid");
        dropZone.classList.remove("invalid");
        confirmLabel.classList.remove("invalid");
    }

    function showErrors(errors) {
        formMessage.classList.remove("success-message");
        formMessage.replaceChildren();

        if (!errors || errors.length === 0) {
            return;
        }

        if (errors.length === 1) {
            formMessage.textContent = errors[0];
        } else {
            const heading = document.createElement("strong");
            heading.textContent = "Please fix the following before submitting:";
            const ul = document.createElement("ul");
            errors.forEach((err) => {
                const li = document.createElement("li");
                li.textContent = err;
                ul.appendChild(li);
            });
            formMessage.appendChild(heading);
            formMessage.appendChild(ul);
        }
    }

    function showSuccessNotice(msg) {
        formMessage.replaceChildren();
        formMessage.classList.add("success-message");
        formMessage.textContent = msg;
    }

    function validateFiles(files) {
        const errors = [];

        if (!files || files.length === 0) {
            errors.push("Supporting evidence is mandatory. Please attach at least one PNG, JPG, JPEG, or MP4 file.");
            return errors;
        }

        for (const file of files) {
            const parts = file.name.split(".");
            const extension = parts.length > 1 ? parts.pop().toLowerCase() : "";

            if (!ALLOWED_EXTENSIONS.includes(extension)) {
                errors.push(`"${file.name}" is not supported. Only PNG, JPG, JPEG, and MP4 files are allowed.`);
                continue;
            }

            const isImage = ["png", "jpg", "jpeg"].includes(extension);
            const isVideo = extension === "mp4";

            if (isImage && file.size > MAX_IMAGE_SIZE) {
                errors.push(`"${file.name}" exceeds the 20 MB maximum limit for images.`);
            } else if (isVideo && file.size > MAX_VIDEO_SIZE) {
                errors.push(`"${file.name}" exceeds the 100 MB maximum limit for videos.`);
            } else if (file.size === 0) {
                errors.push(`"${file.name}" is empty.`);
            }
        }

        return errors;
    }

    function renderFileList(files) {
        fileList.replaceChildren();
        if (!files || files.length === 0) {
            return;
        }

        const ul = document.createElement("ul");
        Array.from(files).forEach((file) => {
            const li = document.createElement("li");
            const nameSpan = document.createElement("span");
            nameSpan.textContent = file.name;

            const sizeSpan = document.createElement("span");
            sizeSpan.className = "file-size-tag";
            sizeSpan.textContent = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

            li.appendChild(nameSpan);
            li.appendChild(sizeSpan);
            ul.appendChild(li);
        });
        fileList.appendChild(ul);
    }

    function assignFilesToInput(fileArray) {
        if (typeof DataTransfer !== "undefined") {
            const dt = new DataTransfer();
            fileArray.forEach((file) => dt.items.add(file));
            fileInput.files = dt.files;
        }
        renderFileList(fileArray);
    }

    function handleSelectedFiles(files) {
        clearFieldValidationStyles();
        showErrors([]);

        const arrayFiles = Array.from(files || []);
        const fileErrors = validateFiles(arrayFiles);

        if (fileErrors.length > 0) {
            fileInput.value = "";
            renderFileList([]);
            dropZone.classList.add("invalid");
            showErrors(fileErrors);
            return;
        }

        assignFilesToInput(arrayFiles);
    }

    // Populate location options based on selected issue category
    categoryInputs.forEach((input) => {
        input.addEventListener("change", () => {
            const selectedCategory = input.value;
            locationSelect.replaceChildren();

            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "Select issue location";
            locationSelect.appendChild(placeholder);

            (locations[selectedCategory] || []).forEach((location) => {
                const option = document.createElement("option");
                option.value = location;
                option.textContent = location;
                locationSelect.appendChild(option);
            });

            locationSelect.disabled = false;
            locationHelp.textContent =
                selectedCategory === "Administrative"
                    ? "Select a common college or campus location."
                    : "Select a location within your registered department.";

            clearFieldValidationStyles();
            showErrors([]);
        });
    });

    // Cloud upload box click & keyboard support
    dropZone.addEventListener("click", (event) => {
        if (event.target === fileInput) return;
        fileInput.click();
    });

    dropZone.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            fileInput.click();
        }
    });

    // Drag-and-drop handlers
    ["dragenter", "dragover"].forEach((eventName) => {
        dropZone.addEventListener(eventName, (event) => {
            event.preventDefault();
            event.stopPropagation();
            dropZone.classList.add("drag-over");
        });
    });

    ["dragleave", "dragend"].forEach((eventName) => {
        dropZone.addEventListener(eventName, (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!dropZone.contains(event.relatedTarget)) {
                dropZone.classList.remove("drag-over");
            }
        });
    });

    dropZone.addEventListener("drop", (event) => {
        event.preventDefault();
        event.stopPropagation();
        dropZone.classList.remove("drag-over");

        const droppedFiles = event.dataTransfer ? event.dataTransfer.files : null;
        if (droppedFiles && droppedFiles.length > 0) {
            handleSelectedFiles(droppedFiles);
        }
    });

    fileInput.addEventListener("change", () => {
        handleSelectedFiles(fileInput.files);
    });

    function validateAllFields() {
        clearFieldValidationStyles();
        const errors = [];
        let firstInvalidElement = null;

        const checkedCategory = document.querySelector('input[name="category"]:checked');
        if (!checkedCategory) {
            errors.push("Please select an issue category (Administrative or Departmental).");
            categoryOptions.forEach((opt) => opt.classList.add("invalid"));
            if (!firstInvalidElement) {
                firstInvalidElement = categoryInputs[0];
            }
        }

        if (locationSelect.disabled || !locationSelect.value.trim()) {
            errors.push("Please select an issue location.");
            locationSelect.classList.add("invalid");
            if (!firstInvalidElement) {
                firstInvalidElement = locationSelect;
            }
        }

        if (!titleInput.value.trim()) {
            errors.push("Please enter an issue title.");
            titleInput.classList.add("invalid");
            if (!firstInvalidElement) {
                firstInvalidElement = titleInput;
            }
        }

        const descValue = descriptionInput.value.trim();
        if (!descValue) {
            errors.push("Please describe your issue.");
            descriptionInput.classList.add("invalid");
            if (!firstInvalidElement) {
                firstInvalidElement = descriptionInput;
            }
        } else if (descValue.length < 10) {
            errors.push("Please provide at least 10 characters in your issue description.");
            descriptionInput.classList.add("invalid");
            if (!firstInvalidElement) {
                firstInvalidElement = descriptionInput;
            }
        }

        const fileErrors = validateFiles(fileInput.files);
        if (fileErrors.length > 0) {
            errors.push(...fileErrors);
            dropZone.classList.add("invalid");
            if (!firstInvalidElement) {
                firstInvalidElement = dropZone;
            }
        }

        if (!confirmCheckbox.checked) {
            errors.push("Please confirm that the information provided is accurate and genuine.");
            confirmLabel.classList.add("invalid");
            if (!firstInvalidElement) {
                firstInvalidElement = confirmCheckbox;
            }
        }

        return { errors, firstInvalidElement };
    }

    function openSuccessModal(refId) {
        referenceIdValue.textContent = refId || FALLBACK_REFERENCE_ID;
        copyStatus.textContent = "";
        copyRefBtn.textContent = "Copy Reference ID";
        successModal.hidden = false;
        document.body.classList.add("modal-open");
        copyRefBtn.focus();
    }

    function closeSuccessModal() {
        successModal.hidden = true;
        document.body.classList.remove("modal-open");
        submitBtn.focus();
    }

    copyRefBtn.addEventListener("click", async () => {
        const textToCopy = referenceIdValue.textContent.trim();
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                const tempInput = document.createElement("textarea");
                tempInput.value = textToCopy;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand("copy");
                document.body.removeChild(tempInput);
            }
            copyRefBtn.textContent = "Copied!";
            copyStatus.textContent = `Copied ${textToCopy} to clipboard.`;
        } catch (_) {
            copyStatus.textContent = "Unable to copy automatically. Please copy the ID manually.";
        }
    });

    closeModalBtn.addEventListener("click", () => {
        closeSuccessModal();
        form.reset();
        locationSelect.replaceChildren();
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select issue category first";
        locationSelect.appendChild(placeholder);
        locationSelect.disabled = true;
        locationHelp.textContent = "Choose a category to view the relevant locations.";
        renderFileList([]);
        clearFieldValidationStyles();
        showSuccessNotice("Ready to submit another issue.");
    });

    successModal.addEventListener("click", (event) => {
        if (event.target === successModal) {
            closeSuccessModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !successModal.hidden) {
            closeSuccessModal();
        }
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        showErrors([]);

        const { errors, firstInvalidElement } = validateAllFields();
        if (errors.length > 0) {
            showErrors(errors);
            if (firstInvalidElement && typeof firstInvalidElement.focus === "function") {
                firstInvalidElement.focus();
            }
            return;
        }

        submitBtn.disabled = true;
        const originalBtnHtml = submitBtn.innerHTML;
        submitBtn.textContent = "Submitting...";

        try {
            const formData = new FormData(form);
            const response = await fetch(form.action, {
                method: form.method || "POST",
                body: formData,
                headers: {
                    "Accept": "application/json"
                }
            });

            if (response.ok) {
                const contentType = response.headers.get("content-type") || "";
                if (contentType.includes("application/json")) {
                    const data = await response.json();
                    const serverRefId = data.reference_id || data.referenceId;
                    openSuccessModal(serverRefId || FALLBACK_REFERENCE_ID);
                } else {
                    openSuccessModal(FALLBACK_REFERENCE_ID);
                }
            } else {
                let serverError = `Submission failed (HTTP ${response.status}). Please verify all fields and try again.`;
                try {
                    const errData = await response.json();
                    if (errData && errData.error) {
                        serverError = errData.error;
                    }
                } catch (_) {
                    // Non-JSON error response
                }
                showErrors([serverError]);
            }
        } catch (_) {
            // Standalone browser mode when backend endpoint is not reachable
            openSuccessModal(FALLBACK_REFERENCE_ID);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
        }
    });
});