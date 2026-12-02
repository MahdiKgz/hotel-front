"use client";
import Link from "next/link";
import { useState } from "react";
import { LuArrowLeft, LuBusFront, LuPlane, LuTrainFront, LuRefreshCw, LuTicket } from "react-icons/lu";
import Header from "@/widgets/landing/Header";
import { useSearchTicketsQuery } from "@/entities/Ticket/services/ticket.service";
import type { TicketKind, TicketSearch } from "@/entities/Ticket/types/ticket.types";
import TicketSearchForm from "./TicketSearchForm";
import { ticketDate, ticketNumber, ticketError } from "./ticket-format";

const kinds = [{ id: "flight", label: "پرواز", icon: LuPlane }, { id: "train", label: "قطار", icon: LuTrainFront }, { id: "bus", label: "اتوبوس", icon: LuBusFront }] as const;
export default function TicketsView({ initial }: { initial: TicketSearch }) {
  const [query, setQuery] = useState(initial);
  const { currentData: data, error, isFetching, refetch } = useSearchTicketsQuery(query, { refetchOnFocus: true, pollingInterval: 60000 });
  const tickets = data?.data.tickets || [];
  function search(next: TicketSearch) {
    setQuery(next);
    window.history.replaceState(null, "", `/tickets?${new URLSearchParams(Object.entries(next).map(([key, value]) => [key, String(value)]))}`);
  }
  function changeKind(kind: TicketKind) { search({ ...query, kind }); }
  return <div className="landing-page booking-page"><Header /><main className="ticket-shell">
    <div className="ticket-page-heading"><div><span className="eyebrow">برنامه سفر شما</span><h1>جستجو و رزرو بلیت</h1><p>انتخاب سفر و ثبت رزرو داخلی</p></div><Link className="ticket-secondary" href={`/tickets/bookings?demo=${query.demo}`}><LuTicket /> رزروهای بلیت من</Link></div>
    <section className="ticket-panel">
      <div className="ticket-kind-tabs" aria-label="نوع بلیت">{kinds.map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-pressed={query.kind === id} onClick={() => changeKind(id)}><Icon aria-hidden="true" />{label}</button>)}</div>
      <TicketSearchForm key={JSON.stringify(query)} initial={query} kind={query.kind} onSearch={search} />
    </section>
    {query.demo && <p className="ticket-demo-banner" role="status">حالت آزمایشی فعال است. تمام سفرها و رزروهای این بخش نمونه‌اند و اعتبار سفر ندارند.</p>}
    <div className="ticket-results-heading"><h2>{isFetching ? "در حال جستجو…" : `${ticketNumber.format(tickets.length)} سفر پیدا شد`}</h2><button type="button" className="ticket-secondary" disabled={isFetching} onClick={() => refetch()}><LuRefreshCw className={isFetching ? "ticket-spin" : ""} /> به‌روزرسانی ظرفیت</button></div>
    <div aria-live="polite" aria-busy={isFetching}>
      {error ? <div className="ticket-empty" role="alert"><h2>دریافت بلیت‌ها انجام نشد</h2><p>{ticketError(error)}</p><button className="ticket-primary" onClick={() => refetch()}>تلاش دوباره</button></div> : isFetching && !data ? <div className="ticket-empty" role="status"><LuRefreshCw className="ticket-spin" /><p>در حال دریافت سفرها…</p></div> : tickets.length === 0 ? <div className="ticket-empty"><LuTicket /><h2>سفری با این شرایط پیدا نشد</h2><p>{query.demo ? "مبدأ تهران، مقصد خالی و یکی از هفت روز آینده را امتحان کنید." : "موجودی واقعی برای این شرایط ثبت نشده است. برای بررسی قابلیت، داده‌های آزمایشی را انتخاب کنید."}</p></div> : <div className="ticket-list">{tickets.map(ticket => {
        const Icon = kinds.find(kind => kind.id === ticket.kind)?.icon || LuTicket;
        return <article key={ticket.id} className="ticket-card">
          <div className="ticket-card-heading"><span className="ticket-operator"><Icon aria-hidden="true" />{ticket.operator}</span>{ticket.isDemo && <span className="ticket-badge">آزمایشی</span>}</div>
          <div className="ticket-card-body"><div className="ticket-itinerary"><div><strong>{ticket.origin}</strong><time dateTime={ticket.departureAt}>{ticketDate(ticket.departureAt)}</time></div><span className="ticket-route-arrow" aria-hidden="true"><LuArrowLeft /></span><div><strong>{ticket.destination}</strong><time dateTime={ticket.arrivalAt}>{ticketDate(ticket.arrivalAt)}</time></div></div>
            <div className="ticket-price"><strong>{ticketNumber.format(ticket.price)} <small>تومان / نفر</small></strong><span>{ticketNumber.format(ticket.availableSeats)} صندلی باقی‌مانده</span><Link className="ticket-primary" href={`/tickets/booking?ticket=${ticket.id}&seats=${query.seats}&demo=${ticket.isDemo}`}>انتخاب سفر <LuArrowLeft /></Link></div></div>
        </article>;
      })}</div>}
    </div>
  </main></div>;
}
