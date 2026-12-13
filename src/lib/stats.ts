const monthKey = (value: string) =>
  new Date(value)
    .toLocaleDateString("en-CA", { timeZone: "Asia/Manila" })
    .slice(0, 7);

/** Counts dates into the last `months` calendar months, oldest first. */
export function byMonth(dates: (string | null)[], months = 6) {
  const [year, month] = monthKey(new Date().toISOString())
    .split("-")
    .map(Number);
  const keys = Array.from({ length: months }, (_, index) =>
    new Date(Date.UTC(year, month - months + index, 1))
      .toISOString()
      .slice(0, 7),
  );
  const found = dates.filter(Boolean).map((date) => monthKey(date as string));
  return {
    labels: keys.map((key) =>
      new Date(`${key}-01T00:00:00Z`).toLocaleString("en-PH", {
        month: "short",
        timeZone: "UTC",
      }),
    ),
    values: keys.map((key) => found.filter((item) => item === key).length),
  };
}
