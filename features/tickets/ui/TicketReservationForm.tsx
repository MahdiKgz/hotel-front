"use client";
import { createRequestId } from "@/shared/lib/request-id";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LuArrowLeft, LuArrowRight, LuCheck, LuCircleCheckBig, LuLockKeyhole, LuRefreshCw, LuUserRound } from "react-icons/lu";
import { useCreateTicketBookingMutation } from "@/entities/Ticket/services/ticket.service";
import { useGetMeQuery } from "@/entities/User/services/auth.service";
import type { Ticket, TicketBooking } from "@/entities/Ticket/types/ticket.types";
import { authHref } from "@/shared/configs/authRedirect";
import { ticketDate, ticketError, ticketNumber } from "./ticket-format";

export default function TicketReservationForm({ ticket, seats, onClose, onBooked }: { ticket: Ticket; seats: number; onClose: () => void; onBooked?: () => void }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [step, setStep] = useState<"details" | "review">("details");
  const [names, setNames] = useState(() => Array.from({ length: seats }, () => ""));
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<TicketBooking | null>(null);
  const [reserve, { isLoading }] = useCreateTicketBookingMutation();
  const { data: account } = useGetMeQuery(undefined, { skip: signedIn !== true });
  const profile = (account as { data?: { user?: { fullName?: string; phone?: string } } } | undefined)?.data?.user;
  const request = useRef<{ payload: string; id: string } | null>(null);
  const inFlight = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { const timer = window.setTimeout(() => setSignedIn(Boolean(sessionStorage.getItem("authToken"))), 0); return () => window.clearTimeout(timer); }, []);
  function review(event: FormEvent) {
    event.preventDefault(); setError("");
    if (names.some(value => value.trim().length < 3) || name.trim().length < 3 || !/^09\d{9}$/.test(phone)) { setError("نام همه مسافران، نام رزروکننده و شماره همراه را کامل کنید."); return; }
    setStep("review"); setAccepted(false); window.setTimeout(() => heading.current?.focus(), 0);
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); if (inFlight.current || !accepted) return;
    setError("");
    const payload = { ticketId: ticket.id, seats, passengerName: name.trim(), contactPhone: phone, demo: ticket.isDemo, expectedUnitPrice: ticket.price, passengers: names.map(fullName => ({ fullName: fullName.trim() })) };
    const signature = JSON.stringify(payload);
    if (request.current?.payload !== signature) request.current = { payload: signature, id: createRequestId() };
    inFlight.current = true;
    try { const result = await reserve({ ...payload, requestId: request.current.id }).unwrap(); setBooking(result.data.booking); onBooked?.(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    catch (error) { setError(ticketError(error)); }
    finally { inFlight.current = false; }
  }
  const returnPath = `/tickets/booking?ticket=${ticket.id}&seats=${seats}&demo=${ticket.isDemo}`;
  if (signedIn === null) return <section className="review-section" role="status">در حال بررسی حساب کاربری…</section>;
  if (!signedIn) return <section className="review-section ticket-auth-gate"><LuLockKeyhole /><h2>برای ادامه وارد حساب شوید</h2><p>سفر و تعداد مسافران پس از ورود حفظ می‌شود.</p><Link className="ticket-primary" href={authHref("/login", returnPath)}>ورود به حساب <LuArrowLeft /></Link><Link className="ticket-secondary" href={authHref("/register", returnPath)}>ساخت حساب</Link></section>;
  if (booking) return <section className="review-section ticket-checkout-success" role="status"><LuCircleCheckBig /><h2>{booking.status === "CANCELLED" ? "این درخواست قبلاً لغو شده است" : "رزرو با موفقیت ثبت شد"}</h2><p>{booking.isDemo ? "رزرو آزمایشی" : "رزرو داخلی"}؛ پرداخت و صدور بلیت سفر انجام نشده است.</p><div className="ticket-confirmation-reference"><span>کد پیگیری</span><bdi>{booking.reference}</bdi></div><p>جزئیات و مسافران در پنل شما قابل مشاهده‌اند.</p><Link className="ticket-primary" href={`/dashboard/reserves?type=ticket&demo=${booking.isDemo}`}>مشاهده رزرو در پنل <LuArrowLeft /></Link><button className="ticket-secondary" onClick={onClose}>انتخاب سفر دیگر</button></section>;
  return <div className="ticket-checkout-form">
    <nav className="ticket-checkout-steps" aria-label="مراحل رزرو"><span className="done"><LuCheck /> انتخاب سفر</span><span className={step === "details" ? "active" : "done"} aria-current={step === "details" ? "step" : undefined}>۲ اطلاعات مسافران</span><span className={step === "review" ? "active" : ""} aria-current={step === "review" ? "step" : undefined}>۳ بررسی و ثبت</span></nav>
    {step === "details" ? <form onSubmit={review}>
      <section className="review-section"><div className="review-section-heading"><span>۱</span><div><h2>اطلاعات مسافران</h2><p>برای هر صندلی، نام یک مسافر را وارد کنید.</p></div></div><div className="ticket-passenger-list">{names.map((value, index) => <label className="ticket-field" key={index}><span><LuUserRound /> مسافر {ticketNumber.format(index + 1)}</span><input required minLength={3} maxLength={100} autoComplete="off" placeholder="نام و نام خانوادگی" value={value} onChange={e => setNames(current => current.map((name, i) => i === index ? e.target.value : name))} /></label>)}</div></section>
      <section className="review-section"><div className="review-section-heading"><span>۲</span><div><h2>اطلاعات تماس رزروکننده</h2><p>اطلاعات پیگیری رزرو</p></div></div>{profile && <button className="ticket-secondary" type="button" onClick={() => { setName(profile.fullName || ""); setPhone(profile.phone || ""); }}>استفاده از اطلاعات حساب</button>}<div className="ticket-passenger-grid"><label className="ticket-field"><span>نام و نام خانوادگی</span><input required minLength={3} maxLength={100} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label><label className="ticket-field"><span>شماره همراه</span><input required type="tel" dir="ltr" inputMode="tel" autoComplete="tel-national" pattern="09[0-9]{9}" maxLength={11} placeholder="09123456789" value={phone} onChange={e => setPhone(e.target.value.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c >= "۰" ? 1776 : 1632))))} /></label></div></section>
      {error && <p className="ticket-error" role="alert">{error}</p>}<div className="ticket-checkout-actions"><button type="button" className="ticket-secondary" onClick={onClose}><LuArrowRight /> بازگشت به سفرها</button><button className="ticket-primary" type="submit">بررسی اطلاعات <LuArrowLeft /></button></div>
    </form> : <form onSubmit={submit} aria-busy={isLoading}>
      <section className="review-section"><h2 ref={heading} tabIndex={-1}>بررسی نهایی رزرو</h2><dl className="ticket-review-details"><div><dt>مسیر</dt><dd>{ticket.origin} به {ticket.destination}</dd></div><div><dt>حرکت</dt><dd>{ticketDate(ticket.departureAt)}</dd></div><div><dt>رزروکننده</dt><dd>{name}</dd></div><div><dt>همراه</dt><dd><bdi>{phone}</bdi></dd></div></dl><h3>مسافران ({ticketNumber.format(seats)} نفر)</h3><ol className="ticket-passenger-review">{names.map((value, i) => <li key={i}>{value}</li>)}</ol><div className="ticket-checkout-total"><span>جمع کل رزرو</span><strong>{ticketNumber.format(ticket.price * seats)} تومان</strong></div></section>
      <section className="review-section"><p className="ticket-help">این رزرو {ticket.isDemo ? "آزمایشی" : "داخلی"} است. پرداختی دریافت نمی‌شود و بلیت سفر صادر نمی‌شود. لغو رزرو تا پیش از حرکت در پنل امکان‌پذیر است.</p><label className="ticket-demo-toggle"><input type="checkbox" required checked={accepted} disabled={isLoading} onChange={e => setAccepted(e.target.checked)} /> اطلاعات سفر و مسافران را بررسی کردم و شرایط رزرو را می‌پذیرم.</label></section>
      {error && <p className="ticket-error" role="alert">{error}</p>}<div className="ticket-checkout-actions"><button type="button" className="ticket-secondary" disabled={isLoading} onClick={() => { setStep("details"); setError(""); }}><LuArrowRight /> ویرایش اطلاعات</button><button className="ticket-primary" type="submit" disabled={isLoading || !accepted}>{isLoading ? <LuRefreshCw className="ticket-spin" /> : <LuLockKeyhole />}{isLoading ? "در حال ثبت رزرو…" : "تأیید و ثبت رزرو"}</button></div>
    </form>}
  </div>;
}
