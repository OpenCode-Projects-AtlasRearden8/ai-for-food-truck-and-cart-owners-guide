(function () {
  const STORAGE_KEY = "solo-cart:permit-tracker:rows";
  const CORE = window.CartKitTracker;
  const tbody = document.getElementById("tracker-body");
  if (!tbody || !CORE) return;

  const summary = document.getElementById("tracker-summary");
  const fields = [
    ["topic", "text", "Topic, such as health permit"],
    ["agency", "text", "Agency and contact"],
    ["asked", "text", "What I asked"],
    ["said", "text", "What they said"],
    ["verifiedWith", "text", "Name or email"],
    ["dateVerified", "date", "Date verified"],
    ["recheckDate", "date", "Recheck or renewal date"],
    ["notes", "text", "Notes, links, fees, forms"],
  ];
  const statusClasses = {
    ok: "status-ok",
    soon: "status-soon",
    overdue: "status-overdue",
    none: "status-none",
    invalid: "status-invalid",
  };

  function blankRow() {
    return {
      topic: "",
      agency: "",
      asked: "",
      said: "",
      verifiedWith: "",
      dateVerified: "",
      recheckDate: "",
      notes: "",
    };
  }

  function loadRows() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [blankRow(), blankRow(), blankRow()];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [blankRow(), blankRow(), blankRow()];
      return parsed.map((row) => Object.assign(blankRow(), row && typeof row === "object" ? row : {}));
    } catch (error) {
      return [blankRow(), blankRow(), blankRow()];
    }
  }

  function saveRows() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch (error) {
      /* Storage can be blocked; the tracker still works for this visit. */
    }
  }

  function updateStatusCell(cell, recheckDate) {
    const status = CORE.statusForDate(recheckDate);
    cell.textContent = "";
    const pill = document.createElement("span");
    pill.className = `status-pill ${statusClasses[status.key] || "status-none"}`;
    pill.textContent = status.label;
    if (status.days !== null) {
      const dayWord = Math.abs(status.days) === 1 ? "day" : "days";
      if (status.days < 0) {
        pill.title = `${Math.abs(status.days)} ${dayWord} past due`;
      } else if (status.days === 0) {
        pill.title = "Due today";
      } else {
        pill.title = `Due in ${status.days} ${dayWord}`;
      }
    }
    cell.appendChild(pill);
  }

  function updateSummary() {
    if (!summary) return;
    const counts = CORE.summarize(rows);
    const parts = [
      `${counts.overdue} overdue`,
      `${counts.soon} due soon`,
      `${counts.ok} okay`,
      `${counts.none} no date`,
    ];
    if (counts.invalid > 0) parts.push(`${counts.invalid} check date`);
    summary.textContent = `${parts.join(" · ")} — ${counts.total} ${counts.total === 1 ? "row" : "rows"} in this browser.`;
  }

  function buildRow(row, index) {
    const tr = document.createElement("tr");
    tr.dataset.index = String(index);

    fields.forEach(([key, type, label]) => {
      const td = document.createElement("td");
      const input = document.createElement("input");
      input.type = type;
      input.value = row[key] || "";
      input.dataset.field = key;
      input.setAttribute("aria-label", `${label}, row ${index + 1}`);
      input.addEventListener("input", () => {
        rows[index][key] = input.value;
        saveRows();
        if (key === "recheckDate") {
          updateStatusCell(statusCell, input.value);
          updateSummary();
        }
      });
      input.addEventListener("change", () => {
        rows[index][key] = input.value;
        saveRows();
        if (key === "recheckDate") {
          updateStatusCell(statusCell, input.value);
          updateSummary();
        }
      });
      td.appendChild(input);
      tr.appendChild(td);
    });

    const statusCell = document.createElement("td");
    statusCell.className = "status-cell";
    updateStatusCell(statusCell, row.recheckDate);
    tr.appendChild(statusCell);

    const removeCell = document.createElement("td");
    removeCell.className = "check-cell";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-row";
    remove.dataset.index = String(index);
    remove.setAttribute("aria-label", `Remove row ${index + 1}`);
    remove.title = "Remove this row";
    remove.textContent = "×";
    removeCell.appendChild(remove);
    tr.appendChild(removeCell);

    return tr;
  }

  function render() {
    tbody.textContent = "";
    rows.forEach((row, index) => tbody.appendChild(buildRow(row, index)));
    updateSummary();
  }

  let rows = loadRows();

  tbody.addEventListener("click", (event) => {
    const button = event.target.closest(".remove-row");
    if (!button) return;
    const index = Number(button.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index >= rows.length) return;
    const row = rows[index];
    const hasContent = Object.values(row).some((value) => String(value || "").trim() !== "");
    if (hasContent) {
      const ok = window.confirm("Remove this row? Its answers will be deleted from this browser.");
      if (!ok) return;
    }
    rows.splice(index, 1);
    if (rows.length === 0) rows.push(blankRow());
    saveRows();
    render();
  });

  document.addEventListener("cartkit:add-row", () => {
    rows.push(blankRow());
    saveRows();
    render();
    const lastRow = tbody.lastElementChild;
    if (lastRow) {
      const firstInput = lastRow.querySelector("input");
      if (firstInput) firstInput.focus();
    }
  });

  render();
})();
