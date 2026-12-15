"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const trackForm = document.getElementById("trackForm");
    const refIdInput = document.getElementById("refIdInput");
    const trackBtn = document.getElementById("trackBtn");
    const errorBox = document.getElementById("trackError");
    const resultSection = document.getElementById("resultSection");

    const resRefId = document.getElementById("resRefId");
    const overallBadge = document.getElementById("overallBadge");

    const countPill = document.getElementById("countPill");
    const countDetail = document.getElementById("countDetail");

    const evalCard = document.getElementById("evalCard");
    const evalPill = document.getElementById("evalPill");
    const evalDetail = document.getElementById("evalDetail");

    const actionCard = document.getElementById("actionCard");
    const actionPill = document.getElementById("actionPill");
    const actionDetail = document.getElementById("actionDetail");

    const stepSubmitted = document.getElementById("stepSubmitted");
    const stepEvaluated = document.getElementById("stepEvaluated");
    const stepAction = document.getElementById("stepAction");
    const stepSubmittedSub = document.getElementById("stepSubmittedSub");
    const stepEvaluatedSub = document.getElementById("stepEvaluatedSub");
    const stepActionSub = document.getElementById("stepActionSub");

    const resCategory = document.getElementById("resCategory");
    const resLocation = document.getElementById("resLocation");
    const resDate = document.getElementById("resDate");
    const resUpdated = document.getElementById("resUpdated");
    const resTitle = document.getElementById("resTitle");
    const resRemarks = document.getElementById("resRemarks");

    function showError(message) {
        resultSection.hidden = true;
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    function clearError() {
        errorBox.textContent = "";
        errorBox.hidden = true;
    }

    function renderIssueStatus(data) {
        clearError();

        const isEvaluated = Boolean(data.evaluated);
        const isActionTaken = Boolean(data.action_taken);
        const totalApplications = Number.isFinite(Number(data.total_applications))
            ? Number(data.total_applications)
            : 1;

        resRefId.textContent = data.reference_id || "—";
        resCategory.textContent = data.category || "—";
        resLocation.textContent = data.location || "—";
        resDate.textContent = data.submitted_at || "—";
        resUpdated.textContent = data.updated_at || "—";
        resTitle.textContent = data.title || "—";
        resRemarks.textContent = data.remarks || "No remarks recorded yet.";

        // Total applications submitted for this problem
        countPill.textContent = totalApplications === 1
            ? "1 Application"
            : `${totalApplications} Applications`;
        countDetail.textContent = totalApplications === 1
            ? "1 student application has been registered for this problem so far."
            : `${totalApplications} student applications have been registered for this same problem.`;

        // Overall badge
        overallBadge.className = "overall-badge";
        if (isEvaluated && isActionTaken) {
            overallBadge.textContent = "Evaluated & Action Taken";
            overallBadge.classList.add("badge-done");
        } else if (isEvaluated && !isActionTaken) {
            overallBadge.textContent = "Evaluated • Action Pending";
            overallBadge.classList.add("badge-progress");
        } else {
            overallBadge.textContent = "Not Yet Evaluated";
            overallBadge.classList.add("badge-pending");
        }

        // Evaluation status
        evalCard.className = "status-box " + (isEvaluated ? "is-positive" : "is-pending");
        evalPill.className = "status-pill " + (isEvaluated ? "pill-yes" : "pill-no");
        evalPill.textContent = isEvaluated ? "Evaluated" : "Not Evaluated";
        evalDetail.textContent = isEvaluated
            ? "This application has been reviewed and evaluated by the concerned authority."
            : "This application has not been evaluated yet.";

        // Action Taken status
        actionCard.className = "status-box " + (isActionTaken ? "is-positive" : "is-pending");
        actionPill.className = "status-pill " + (isActionTaken ? "pill-yes" : "pill-no");
        actionPill.textContent = isActionTaken ? "Action Taken" : "No Action Taken";
        actionDetail.textContent = isActionTaken
            ? "Action has been taken on this issue. See remarks below for details."
            : "No action has been taken yet.";

        // Progress timeline states
        stepSubmitted.className = "step-item completed";
        stepSubmittedSub.textContent = data.submitted_at
            ? `Submitted on ${data.submitted_at}`
            : "Application received.";

        stepEvaluated.className = "step-item " + (isEvaluated ? "completed" : "active");
        stepEvaluatedSub.textContent = isEvaluated
            ? "Evaluation completed."
            : "Awaiting evaluation.";

        stepAction.className = "step-item";
        if (isActionTaken) {
            stepAction.classList.add("completed");
            stepActionSub.textContent = "Action taken on this issue.";
        } else if (isEvaluated) {
            stepAction.classList.add("active");
            stepActionSub.textContent = "Evaluated; action not yet taken.";
        } else {
            stepActionSub.textContent = "Action not taken yet.";
        }

        resultSection.hidden = false;
    }

    async function lookupReferenceId(rawId) {
        const refId = (rawId || "").trim().toUpperCase();
        if (!refId) {
            showError("Please enter a Reference ID to track your issue.");
            refIdInput.focus();
            return;
        }

        clearError();
        trackBtn.disabled = true;
        const originalText = trackBtn.textContent;
        trackBtn.textContent = "Tracking...";

        try {
            const response = await fetch(`/api/issues/track/${encodeURIComponent(refId)}`, {
                headers: { "Accept": "application/json" }
            });

            if (response.ok) {
                const payload = await response.json();
                renderIssueStatus(payload);
                return;
            }

            if (response.status === 404) {
                showError(`No issue found with Reference ID "${refId}". Please verify the ID and try again.`);
                return;
            }

            let serverMessage = `Unable to fetch status for "${refId}" (HTTP ${response.status}).`;
            try {
                const errPayload = await response.json();
                if (errPayload && errPayload.error) {
                    serverMessage = errPayload.error;
                }
            } catch (_) {
                // Non-JSON error response
            }
            showError(serverMessage);
        } catch (_) {
            showError("Unable to connect to the server right now. Please try again later.");
        } finally {
            trackBtn.disabled = false;
            trackBtn.textContent = originalText;
        }
    }

    trackForm.addEventListener("submit", (event) => {
        event.preventDefault();
        lookupReferenceId(refIdInput.value);
    });

    // Support direct ?ref=RKM-2026-000125 query links
    const params = new URLSearchParams(window.location.search);
    const initialRef = params.get("ref");
    if (initialRef) {
        refIdInput.value = initialRef;
        lookupReferenceId(initialRef);
    }
});