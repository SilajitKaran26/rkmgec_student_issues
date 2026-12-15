"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll(".filter-tab");
    const tbody = document.getElementById("applicationsTbody");
    const tableSummary = document.getElementById("tableSummary");

    const countSubmittedEl = document.getElementById("countSubmitted");
    const countEvaluatedEl = document.getElementById("countEvaluated");
    const countActionTakenEl = document.getElementById("countActionTaken");
    const countAllEl = document.getElementById("countAll");

    let allApplications = [];
    let activeFilter = "all";

    function updateTabCounts(items) {
        const submittedCount = items.length;
        const evaluatedCount = items.filter((item) => Boolean(item.evaluated)).length;
        const actionTakenCount = items.filter((item) => Boolean(item.action_taken)).length;

        countSubmittedEl.textContent = String(submittedCount);
        countEvaluatedEl.textContent = String(evaluatedCount);
        countActionTakenEl.textContent = String(actionTakenCount);
        countAllEl.textContent = String(items.length);
    }

    function matchesFilter(item, filterKey) {
        if (filterKey === "all") return true;
        if (filterKey === "submitted") return true;
        if (filterKey === "evaluated") return Boolean(item.evaluated);
        if (filterKey === "action_taken") return Boolean(item.action_taken);
        return true;
    }

    function renderRows() {
        const filtered = allApplications.filter((item) => matchesFilter(item, activeFilter));
        tbody.replaceChildren();

        if (filtered.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 8;
            td.className = "empty-cell";
            td.textContent = allApplications.length === 0
                ? "No applications found yet. Submit an issue to see it listed here."
                : "No applications match the selected filter.";
            tr.appendChild(td);
            tbody.appendChild(tr);
            tableSummary.textContent = "Showing 0 of 0 applications";
            return;
        }

        filtered.forEach((item) => {
            const tr = document.createElement("tr");

            // 1. Reference ID
            const refTd = document.createElement("td");
            refTd.className = "ref-cell";
            const refLink = document.createElement("a");
            refLink.href = `/TrackIssue.html?ref=${encodeURIComponent(item.reference_id || "")}`;
            refLink.textContent = item.reference_id || "—";
            refTd.appendChild(refLink);

            // 2. Category & Location
            const catTd = document.createElement("td");
            catTd.textContent = item.category || "—";
            if (item.location) {
                catTd.appendChild(document.createElement("br"));
                const locSpan = document.createElement("span");
                locSpan.className = "sub-text";
                locSpan.textContent = item.location;
                catTd.appendChild(locSpan);
            }

            // 3. Issue Title
            const titleTd = document.createElement("td");
            titleTd.textContent = item.title || "—";

            // 4. Problem Applications (count of applications on this problem)
            const problemCountTd = document.createElement("td");
            const countNum = Number.isFinite(Number(item.problem_applications))
                ? Number(item.problem_applications)
                : 1;
            const countBadge = document.createElement("span");
            countBadge.className = "problem-count-pill";
            countBadge.textContent = countNum === 1 ? "1 Application" : `${countNum} Applications`;
            problemCountTd.appendChild(countBadge);

            // 5. Status
            const statusTd = document.createElement("td");
            const statusBadge = document.createElement("span");
            statusBadge.className = "badge badge-submitted";
            statusBadge.textContent = item.status || "Submitted";
            statusTd.appendChild(statusBadge);

            // 6. Evaluation
            const evalTd = document.createElement("td");
            const evalBadge = document.createElement("span");
            if (item.evaluated) {
                evalBadge.className = "badge badge-evaluated";
                evalBadge.textContent = "Evaluated";
            } else {
                evalBadge.className = "badge badge-pending";
                evalBadge.textContent = "Not Evaluated";
            }
            evalTd.appendChild(evalBadge);

            // 7. Action Taken
            const actionTd = document.createElement("td");
            const actionBadge = document.createElement("span");
            if (item.action_taken) {
                actionBadge.className = "badge badge-action-yes";
                actionBadge.textContent = "Action Taken";
            } else {
                actionBadge.className = "badge badge-pending";
                actionBadge.textContent = "No Action Taken";
            }
            actionTd.appendChild(actionBadge);

            // 8. Created On
            const dateTd = document.createElement("td");
            dateTd.textContent = item.created_at || item.submitted_at || "—";

            tr.append(refTd, catTd, titleTd, problemCountTd, statusTd, evalTd, actionTd, dateTd);
            tbody.appendChild(tr);
        });

        tableSummary.textContent = `Showing 1–${filtered.length} of ${filtered.length} applications`;
    }

    async function loadRealApplications() {
        try {
            const response = await fetch("/api/issues/my", {
                headers: { "Accept": "application/json" }
            });
            if (!response.ok) {
                updateTabCounts([]);
                renderRows();
                return;
            }
            const data = await response.json();
            allApplications = Array.isArray(data) ? data : (Array.isArray(data.applications) ? data.applications : []);
            updateTabCounts(allApplications);
            renderRows();
        } catch (_) {
            updateTabCounts([]);
            renderRows();
        }
    }

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach((t) => t.classList.remove("active"));
            tab.classList.add("active");
            activeFilter = tab.getAttribute("data-filter") || "all";
            renderRows();
        });
    });

    loadRealApplications();
});