"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { LuCalendarDays, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { addDays, iranToday, isISODate, persianDateLabel, persianMonthLength, persianMonths, persianParts, persianToISO } from "@/shared/lib/persian-date";

interface Props {
  value?: string; onChange: (iso: string) => void; min?: string; max?: string;
  label?: string; placeholder?: string; disabled?: boolean; invalid?: boolean; onBlur?: () => void;
}
const numbers = new Intl.NumberFormat("fa-IR", { useGrouping: false });
export default function PersianDatePicker({ value: inputValue = "", onChange, min: inputMin, max: inputMax, label = "انتخاب تاریخ", placeholder = "انتخاب تاریخ شمسی", disabled, invalid, onBlur }: Props) {
  const supported = (value?: string) => isISODate(value) && value >= "1900-01-01" && value <= "2200-12-31" ? value : "";
  const value = supported(inputValue), min = supported(inputMin), max = supported(inputMax);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => persianParts(value || min || iranToday()));
  const [focused, setFocused] = useState(value || min || iranToday());
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const first = persianToISO(month.year, month.month, 1);
  const offset = (new Date(`${first}T12:00:00Z`).getUTCDay() + 1) % 7;
  const length = persianMonthLength(month.year, month.month);
  const allowed = (iso: string) => (!min || iso >= min) && (!max || iso <= max);
  const calendarFocus = Array.from({ length }, (_, i) => addDays(first, i)).find(iso => iso === focused && allowed(iso)) || Array.from({ length }, (_, i) => addDays(first, i)).find(allowed);
  function close() { setOpen(false); onBlur?.(); trigger.current?.focus(); }
  function select(iso: string) { if (allowed(iso)) { onChange(iso); close(); } }
  function show() {
    const target = value && allowed(value) ? value : min || iranToday();
    setMonth(persianParts(target)); setFocused(target); setOpen(true);
  }
  function moveMonth(delta: number) {
    const date = persianParts(addDays(first, delta > 0 ? length : -1));
    setMonth(date); setFocused(persianToISO(date.year, date.month, 1));
  }
  useEffect(() => {
    if (!open) return;
    function reposition() {
      const bounds = trigger.current?.getBoundingClientRect();
      if (!bounds) return;
      const width = Math.min(320, window.innerWidth - 24);
      const below = bounds.bottom + 8;
      setPosition({ left: Math.max(12, Math.min(bounds.right - width, window.innerWidth - width - 12)), top: Math.max(12, below + 390 > window.innerHeight ? bounds.top - 390 : below) });
    }
    function outside(event: PointerEvent) { if (!popup.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) { setOpen(false); onBlur?.(); } }
    reposition();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => { document.removeEventListener("pointerdown", outside); window.removeEventListener("resize", reposition); window.removeEventListener("scroll", reposition, true); };
  }, [open, onBlur]);
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => popup.current?.querySelector<HTMLButtonElement>(`[data-date="${calendarFocus}"]`)?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [open, calendarFocus]);
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") { event.preventDefault(); close(); return; }
    if (event.key === "Tab") {
      const buttons = Array.from(popup.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled), select") || []);
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (event.shiftKey && current === 0) { event.preventDefault(); buttons.at(-1)?.focus(); }
      else if (!event.shiftKey && current === buttons.length - 1) { event.preventDefault(); buttons[0]?.focus(); }
      return;
    }
    if (!(event.target as HTMLElement).hasAttribute("data-date")) return;
    const delta = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (delta) { event.preventDefault(); const next = addDays((event.target as HTMLElement).getAttribute("data-date") || focused, delta); if (allowed(next)) { setFocused(next); setMonth(persianParts(next)); } }
  }
  const years = Array.from({ length: 121 }, (_, i) => persianParts(iranToday()).year - 60 + i);
  return <span className="persian-date-picker">
    <button ref={trigger} type="button" className={`persian-date-trigger ${value ? "has-value" : ""}`} aria-label={`${label}${value ? `، ${persianDateLabel(value)}` : ""}`} aria-expanded={open} aria-haspopup="dialog" aria-controls={open ? id : undefined} data-invalid={invalid} disabled={disabled} onClick={() => open ? close() : show()}><LuCalendarDays aria-hidden="true" /><span>{persianDateLabel(value) || placeholder}</span></button>
    {open && createPortal(<div ref={popup} id={id} role="dialog" aria-modal="true" aria-label={`تقویم شمسی؛ ${label}`} className="persian-calendar" dir="rtl" style={{ top: position.top, left: position.left }} onKeyDown={keyboard}>
      <div className="persian-calendar-heading"><button type="button" aria-label="ماه قبل" onClick={() => moveMonth(-1)}><LuChevronRight /></button>
        <select aria-label="ماه شمسی" value={month.month} onChange={e => { const m = Number(e.target.value); setMonth({ ...month, month: m }); setFocused(persianToISO(month.year, m, 1)); }}>{persianMonths.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}</select>
        <select aria-label="سال شمسی" value={month.year} onChange={e => { const y = Number(e.target.value); setMonth({ ...month, year: y }); setFocused(persianToISO(y, month.month, 1)); }}>{years.map(year => <option key={year} value={year}>{numbers.format(year)}</option>)}</select>
        <button type="button" aria-label="ماه بعد" onClick={() => moveMonth(1)}><LuChevronLeft /></button></div>
      <div className="persian-calendar-week" aria-hidden="true">{["ش", "ی", "د", "س", "چ", "پ", "ج"].map(day => <span key={day}>{day}</span>)}</div>
      <div className="persian-calendar-days" role="group" aria-label="روزهای ماه">{Array.from({ length: offset }, (_, i) => <span key={`empty-${i}`} />)}{Array.from({ length }, (_, i) => {
        const iso = addDays(first, i);
        return <button type="button" key={iso} data-date={iso} aria-label={persianDateLabel(iso)} aria-pressed={value === iso} aria-current={iso === iranToday() ? "date" : undefined} disabled={!allowed(iso)} tabIndex={iso === calendarFocus ? 0 : -1} onClick={() => select(iso)}>{numbers.format(i + 1)}</button>;
      })}</div>
      <div className="persian-calendar-footer"><button type="button" disabled={!allowed(iranToday())} onClick={() => select(iranToday())}>امروز</button><button type="button" onClick={() => { onChange(""); close(); }}>پاک کردن</button><button type="button" onClick={close}>بستن</button></div>
    </div>, document.body)}
  </span>;
}
