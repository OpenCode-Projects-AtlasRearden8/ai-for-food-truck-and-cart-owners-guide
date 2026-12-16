(function () {
  const body = document.body;
  const pageKey = body.dataset.page || "site";
  const prefix = `solo-cart:${pageKey}:`;

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Storage can be blocked in private modes; the page still works. */
    }
  }

  function safeRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* Ignore unavailable storage. */
    }
  }

  function fieldKey(element) {
    return element.dataset.persist || element.id || element.name || "";
  }

  function persistableFields() {
    return document.querySelectorAll(
      'input[type="text"], input[type="date"], input[type="checkbox"], textarea, [contenteditable="true"]',
    );
  }

  function readField(element) {
    if (element.type === "checkbox") return element.checked ? "true" : "false";
    if (element.isContentEditable) return element.textContent;
    return element.value;
  }

  function writeField(element, value) {
    if (value === null) return;
    if (element.type === "checkbox") {
      element.checked = value === "true";
    } else if (element.isContentEditable) {
      element.textContent = value;
    } else {
      element.value = value;
    }
  }

  function updateProgress() {
    document.querySelectorAll("[data-progress]").forEach((note) => {
      const scope = document.querySelector(note.dataset.progress);
      if (!scope) return;
      const boxes = scope.querySelectorAll('input[type="checkbox"]');
      const done = Array.from(boxes).filter((box) => box.checked).length;
      note.textContent = `${done} of ${boxes.length} checked`;
    });
  }

  function restoreFields() {
    persistableFields().forEach((element) => {
      const key = fieldKey(element);
      if (!key) return;
      const stored = safeGet(prefix + key);
      if (stored !== null) writeField(element, stored);
    });
    updateProgress();
  }

  function bindFields() {
    persistableFields().forEach((element) => {
      const key = fieldKey(element);
      if (!key) return;
      const save = () => {
        safeSet(prefix + key, readField(element));
        if (element.type === "checkbox") updateProgress();
      };
      element.addEventListener("input", save);
      element.addEventListener("change", save);
    });
  }

  function bindButtons() {
    document.querySelectorAll("[data-print]").forEach((button) => {
      button.addEventListener("click", () => window.print());
    });

    document.querySelectorAll("[data-reset]").forEach((button) => {
      button.addEventListener("click", () => {
        const scope = button.dataset.reset || pageKey;
        const ok = window.confirm(
          "Clear the saved answers on this page? Your printed copies are not affected.",
        );
        if (!ok) return;
        const removePrefix = `solo-cart:${scope}:`;
        try {
          const keys = [];
          for (let i = 0; i < window.localStorage.length; i += 1) {
            const key = window.localStorage.key(i);
            if (key && key.startsWith(removePrefix)) keys.push(key);
          }
          keys.forEach((key) => safeRemove(key));
        } catch (error) {
          /* Ignore unavailable storage. */
        }
        window.location.reload();
      });
    });

    document.querySelectorAll("[data-add-row]").forEach((button) => {
      button.addEventListener("click", () => {
        document.dispatchEvent(new CustomEvent("cartkit:add-row"));
      });
    });

    document.querySelectorAll("[data-remove-row]").forEach((button) => {
      button.addEventListener("click", () => {
        document.dispatchEvent(
          new CustomEvent("cartkit:remove-row", { detail: { index: button.dataset.removeRow } }),
        );
      });
    });
  }

  restoreFields();
  bindFields();
  bindButtons();
  updateProgress();
})();
