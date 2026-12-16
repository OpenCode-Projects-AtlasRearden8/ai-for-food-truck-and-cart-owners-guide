(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.CartKitTracker = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const DAY_MS = 24 * 60 * 60 * 1000;

  function parseIsoDate(value) {
    if (typeof value !== "string") return null;
    const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    const stamp = Date.UTC(year, month - 1, day);
    const date = new Date(stamp);
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }
    return stamp;
  }

  function todayStamp(today) {
    if (today instanceof Date && !Number.isNaN(today.getTime())) {
      return Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    }
    if (typeof today === "string") {
      const parsed = parseIsoDate(today);
      if (parsed !== null) return parsed;
    }
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function statusForDate(recheckDate, today) {
    if (recheckDate === null || recheckDate === undefined || String(recheckDate).trim() === "") {
      return { key: "none", label: "No date", days: null };
    }
    const target = parseIsoDate(String(recheckDate));
    if (target === null) {
      return { key: "invalid", label: "Check date", days: null };
    }
    const base = todayStamp(today);
    const days = Math.round((target - base) / DAY_MS);
    if (days < 0) {
      return { key: "overdue", label: "Overdue", days };
    }
    if (days <= 30) {
      return { key: "soon", label: "Due soon", days };
    }
    return { key: "ok", label: "Okay", days };
  }

  function summarize(rows, today) {
    const counts = { overdue: 0, soon: 0, ok: 0, none: 0, invalid: 0, total: 0 };
    for (const row of rows || []) {
      const status = statusForDate(row && row.recheckDate, today);
      counts[status.key] += 1;
      counts.total += 1;
    }
    return counts;
  }

  return { parseIsoDate, statusForDate, summarize };
});
