const DAY = 86400000;
export const persianMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const partsFormatter = new Intl.DateTimeFormat("en-u-ca-persian", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
export function isISODate(value?: string): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}
export function persianParts(iso: string) {
  const parts = partsFormatter.formatToParts(new Date(`${iso}T12:00:00Z`));
  const part = (name: string) => Number(parts.find(item => item.type === name)?.value);
  return { year: part("year"), month: part("month"), day: part("day") };
}
export function iranToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
export function addDays(iso: string, days: number) {
  return new Date(Date.parse(`${iso}T12:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}
const starts = new Map<number, string>();
function yearStart(year: number) {
  if (!Number.isInteger(year) || year < 1200 || year > 1600) throw new RangeError("سال خارج از بازه تقویم است");
  const cached = starts.get(year);
  if (cached) return cached;
  for (let day = 18; day <= 23; day++) {
    const iso = `${year + 621}-03-${day}`;
    const parts = persianParts(iso);
    if (parts.year === year && parts.month === 1 && parts.day === 1) { starts.set(year, iso); return iso; }
  }
  throw new RangeError("سال نامعتبر است");
}
export function persianMonthLength(year: number, month: number) {
  if (month < 1 || month > 12 || !Number.isInteger(month)) throw new RangeError("ماه نامعتبر است");
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return (Date.parse(yearStart(year + 1)) - Date.parse(yearStart(year))) / DAY - 336;
}
export function persianToISO(year: number, month: number, day: number) {
  if (!Number.isInteger(day) || day < 1 || day > persianMonthLength(year, month)) throw new RangeError("روز نامعتبر است");
  const offset = month <= 7 ? (month - 1) * 31 : 186 + (month - 7) * 30;
  return addDays(yearStart(year), offset + day - 1);
}
export function persianDateLabel(iso?: string) {
  const date = iso?.slice(0, 10);
  if (!isISODate(date)) return "";
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" }).format(new Date(`${date}T12:00:00Z`));
}
