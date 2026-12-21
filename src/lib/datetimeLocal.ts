/**
 * `<input type="datetime-local">` holds a wall-clock time with no zone, while
 * the API stores and returns UTC. Always convert with these two helpers:
 * `toISOString().slice(0, 16)` puts the UTC clock time in the field, so every
 * save moved the date back by the zone offset (7 hours in Vietnam).
 */

/** API date → value for a datetime-local field, in the browser's time zone. */
export function toDatetimeLocal(date: string | Date): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

/** datetime-local value (browser's time zone) → ISO string in UTC for the API. */
export function fromDatetimeLocal(value: string): string {
  return new Date(value).toISOString();
}
