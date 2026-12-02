"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LuArrowLeft, LuRefreshCw, LuTicket, LuX } from "react-icons/lu";
import Header from "@/widgets/landing/Header";
import { useMyTicketBookingsQuery, useCancelTicketBookingMutation } from "@/entities/Ticket/services/ticket.service";
import { authHref } from "@/shared/configs/authRedirect";
import { ticketDate, ticketError, ticketNumber } from "./ticket-format";
export default function TicketBookingsView({ initialDemo }: { initialDemo: boolean }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(timer); }, []);
  const [demo, setDemo] = useState(initialDemo);
  const [auth, setAuth] = useState<"checking" | "guest" | "signed-in">("checking");
  const [actionError, setActionError] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const { currentData: data, error, isFetching, refetch } = useMyTicketBookingsQuery(demo, { skip: auth !== "signed-in" });
  const [cancel, { isLoading: cancelling }] = useCancelTicketBookingMutation();
  useEffect(() => { const timer = window.setTimeout(() => setAuth(sessionStorage.getItem("authToken") ? "signed-in" : "guest"), 0); return () => window.clearTimeout(timer); }, []);
  async function cancelBooking(id: number) {
    setActionError(""); setNotice("");
    try { await cancel(id).unwrap(); setConfirmId(null); setNotice("رزرو لغو شد و ظرفیت به سفر برگشت."); }
    catch (error) { setActionError(ticketError(error)); }
  }
  return <div className="landing-page booking-page"><Header /><main className="ticket-shell">
    <div className="ticket-page-heading"><div><h1>رزروهای بلیت من</h1><p>سوابق رزرو داخلی و وضعیت لغو</p></div><Link className="ticket-secondary" href={`/tickets?demo=${demo}`}><LuTicket /> رزرو بلیت جدید</Link></div>
    <nav className="ticket-bookings-nav" aria-label="رزروهای من"><Link className="ticket-secondary" href="/bookings">رزروهای هتل</Link><span className="ticket-badge">رزروهای بلیت</span></nav>
    <label className="ticket-demo-toggle"><input type="checkbox" checked={demo} onChange={event => { setDemo(event.target.checked); setConfirmId(null); setActionError(""); setNotice(""); window.history.replaceState(null, "", `/tickets/bookings?demo=${event.target.checked}`); }} /> نمایش رزروهای آزمایشی</label>
    {demo && <p className="ticket-demo-banner">رزروهای آزمایشی اعتبار سفر ندارند.</p>}
    {actionError && <p className="ticket-error" role="alert">{actionError}</p>}{notice && <p className="ticket-success" role="status">{notice}</p>}
    {auth === "checking" || (isFetching && !data) ? <p role="status">در حال دریافت رزروها…</p> : auth === "guest" ? <div className="ticket-empty"><h2>برای دیدن رزروها وارد شوید</h2><Link className="ticket-primary" href={authHref("/login", `/tickets/bookings?demo=${demo}`)}>ورود به حساب <LuArrowLeft /></Link></div> : error ? <div className="ticket-empty" role="alert"><p>{ticketError(error)}</p><button type="button" className="ticket-secondary" onClick={() => refetch()}><LuRefreshCw /> تلاش دوباره</button></div> : !data?.data.bookings.length ? <div className="ticket-empty"><LuTicket /><h2>هنوز رزرو بلیتی در این بخش ندارید</h2><Link className="ticket-primary" href={`/tickets?demo=${demo}`}>جستجوی بلیت</Link></div> : <div className="ticket-list">{data.data.bookings.map(booking => {
      const departed = booking.ticket ? new Date(booking.ticket.departureAt).getTime() <= now : true;
      const cancelled = booking.status === "CANCELLED";
      return <article className="ticket-card" key={booking.id}>
        <div className="ticket-card-heading"><h2>{booking.ticket?.origin} به {booking.ticket?.destination}</h2><span className={`ticket-status ${cancelled ? "cancelled" : "reserved"}`}>{cancelled ? "لغوشده" : departed ? "زمان سفر گذشته" : "رزروشده"}</span>{booking.isDemo && <span className="ticket-badge">آزمایشی</span>}</div>
        <p className="ticket-help">{booking.ticket && ticketDate(booking.ticket.departureAt)} · {ticketNumber.format(booking.seats)} صندلی · {booking.passengerName}</p>
        <p className="ticket-reference">کد پیگیری: <bdi>{booking.reference}</bdi></p>
        <div className="ticket-card-heading"><strong>{ticketNumber.format(Number(booking.totalPrice))} تومان</strong>{!cancelled && !departed && <button type="button" className="ticket-secondary ticket-danger" disabled={cancelling} onClick={() => setConfirmId(booking.id)}><LuX /> لغو رزرو</button>}</div>
        <p className="ticket-help">رزرو داخلی؛ پرداخت و صدور بلیت انجام نشده است.</p>
        {confirmId === booking.id && <div className="ticket-cancel-confirm"><p>رزرو این سفر برای {ticketNumber.format(booking.seats)} صندلی لغو شود؟</p><div className="ticket-actions"><button className="ticket-primary ticket-danger" disabled={cancelling} onClick={() => cancelBooking(booking.id)}>{cancelling ? "در حال لغو…" : "تأیید لغو"}</button><button className="ticket-secondary" disabled={cancelling} onClick={() => setConfirmId(null)}>انصراف</button></div></div>}
      </article>;
    })}</div>}
  </main></div>;
}
