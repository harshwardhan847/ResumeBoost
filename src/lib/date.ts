const IST_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Returns today's date as "YYYY-MM-DD" in IST — the free-tier quota resets on this boundary. */
export function todayInIST(now: number = Date.now()): string {
  // en-CA locale formats as YYYY-MM-DD.
  return IST_FORMATTER.format(new Date(now));
}
