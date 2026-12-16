const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});
const compactPeso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  notation: "compact",
  maximumFractionDigits: 1,
});
const dateFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});
const dateTimeFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

export const money = (value: number) => peso.format(value);
export const shortMoney = (value: number) => compactPeso.format(value);

export const formatDate = (value: string | null | undefined) =>
  value ? dateFormat.format(new Date(value)) : "—";

export const formatDateTime = (value: string) =>
  dateTimeFormat.format(new Date(value));

/** "13:30:00" or "13:30" as "1:30 PM". */
export function formatTime(value: string | null | undefined) {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

/** Today as YYYY-MM-DD in the Philippines. */
export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

export const fullName = (person: { first_name: string; last_name: string }) =>
  `${person.first_name} ${person.last_name}`.trim();

/** Only web links are followed, so a stored value can never run a script. */
export const safeUrl = (value: string | null | undefined) =>
  value && /^https?:\/\//i.test(value) ? value : null;

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    let text = String(value ?? "");
    // Stop spreadsheet apps from treating user text as a formula.
    if (/^[=+\-@\t\r]/.test(text) && typeof value !== "number") {
      text = `'${text}`;
    }
    return `"${text.replaceAll('"', '""')}"`;
  };
  const csv = rows.map((row) => row.map(cell).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }),
  );
  link.download = `${name}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}
