"use client";
import PersianDatePicker from "@/shared/ui/PersianDatePicker";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LuArrowLeftRight, LuSearch } from "react-icons/lu";
import type { TicketKind, TicketSearch } from "@/entities/Ticket/types/ticket.types";

export default function TicketSearchForm({ kind, initial, onSearch }: { kind: TicketKind; initial?: TicketSearch; onSearch?: (query: TicketSearch) => void }) {
  const router = useRouter();
  const [origin, setOrigin] = useState(initial?.origin || "");
  const [destination, setDestination] = useState(initial?.destination || "");
  const [date, setDate] = useState(initial?.date || "");
  const [seats, setSeats] = useState(initial?.seats || 1);
  const [demo, setDemo] = useState(initial?.demo || false);
  const [error, setError] = useState("");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    if (origin.trim() && origin.trim() === destination.trim()) { setError("مبدأ و مقصد باید متفاوت باشند."); return; }
    const query = { kind, origin: origin.trim(), destination: destination.trim(), date, seats, demo };
    if (onSearch) onSearch(query);
    else router.push(`/tickets?${new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)]))}`);
  }
  return <form className="ticket-search-form" onSubmit={submit}>
    <div className="ticket-form-grid">
      <label className="ticket-field"><span>مبدأ</span><input value={origin} onChange={e => setOrigin(e.target.value)} maxLength={100} placeholder="مثلاً تهران" /></label>
      <button type="button" className="ticket-icon-button" aria-label="جابه‌جایی مبدأ و مقصد" onClick={() => { setOrigin(destination); setDestination(origin); }}><LuArrowLeftRight /></button>
      <label className="ticket-field"><span>مقصد</span><input value={destination} onChange={e => setDestination(e.target.value)} maxLength={100} placeholder="همه مقصدها" /></label>
      <label className="ticket-field"><span>تاریخ حرکت</span><PersianDatePicker label="تاریخ حرکت" min={today} value={date} onChange={setDate} /></label>
      <label className="ticket-field"><span>تعداد صندلی</span><select value={seats} onChange={e => setSeats(Number(e.target.value))}>{Array.from({ length: 9 }, (_, i) => <option key={i} value={i + 1}>{new Intl.NumberFormat("fa-IR").format(i + 1)} مسافر</option>)}</select></label>
      <button type="submit" className="ticket-primary"><LuSearch /> جستجوی بلیت</button>
    </div>
    <label className="ticket-demo-toggle"><input type="checkbox" checked={demo} onChange={e => setDemo(e.target.checked)} /> نمایش داده‌های آزمایشی</label>
    <p className="ticket-help">سفر یک‌طرفه؛ رزرو داخلی بدون پرداخت و صدور بلیت. {demo && "نمونه‌ها: تهران به کیش (پرواز)، مشهد (قطار) و شیراز (اتوبوس)، هفت روز آینده."}</p>
    {error && <p role="alert" className="ticket-error">{error}</p>}
  </form>;
}
