"use client";
import { useState } from "react";
import type { Ticket } from "@/entities/Ticket/types/ticket.types";
import Link from "next/link";
import { LuArrowRight, LuCircleAlert, LuTicket } from "react-icons/lu";
import Header from "@/widgets/landing/Header";
import { useTicketDetailsQuery } from "@/entities/Ticket/services/ticket.service";
import TicketReservationForm from "./TicketReservationForm";
import { ticketDate, ticketError, ticketNumber } from "./ticket-format";
export default function TicketCheckoutView({ id, seats, demo }: { id: number; seats: number; demo: boolean }) {
  const { currentData: data, error, isFetching } = useTicketDetailsQuery({ id, demo }, { skip: !id, refetchOnMountOrArgChange: true });
  const [bookedTicket, setBookedTicket] = useState<Ticket | null>(null);
  const ticket = bookedTicket || data?.data.ticket;
  const back = `/tickets?kind=${ticket?.kind || "flight"}&demo=${demo}&seats=${seats}`;
  return <div className="landing-page booking-page"><Header /><main className="booking-shell ticket-checkout-shell"><div className="booking-page-title"><div><span>سفر شما</span><h1>تکمیل رزرو بلیت</h1><p>اطلاعات مسافران را وارد و پیش از ثبت نهایی بررسی کنید.</p></div><Link href={back}><LuArrowRight /> بازگشت به سفرها</Link></div>
    {isFetching && !ticket ? <div className="ticket-empty" role="status">در حال دریافت جزئیات سفر…</div> : (!bookedTicket && error) || !ticket ? <div className="ticket-empty" role="alert"><LuCircleAlert /><h2>سفر در دسترس نیست</h2><p>{error ? ticketError(error) : "یک سفر از نتایج جستجو انتخاب کنید."}</p><Link className="ticket-primary" href={back}>انتخاب سفر دیگر</Link></div> : !bookedTicket && ticket.availableSeats < seats ? <div className="ticket-empty" role="alert"><h2>ظرفیت این سفر تغییر کرده است</h2><p>ظرفیت باقی‌مانده: {ticketNumber.format(ticket.availableSeats)} صندلی</p><Link className="ticket-primary" href={back}>انتخاب سفر یا تعداد دیگر</Link></div> : <><p className="ticket-demo-banner">{ticket.isDemo ? "حالت آزمایشی؛ این رزرو اعتبار سفر ندارد." : "رزرو داخلی؛ پرداخت و صدور بلیت سفر در این نسخه انجام نمی‌شود."}</p><div className="booking-review-layout"><TicketReservationForm onBooked={() => setBookedTicket(ticket)} ticket={ticket} seats={seats} onClose={() => { window.location.href = back; }} /><aside className="ticket-checkout-summary"><span className="ticket-summary-icon"><LuTicket /></span><span className="eyebrow">{ticket.operator}</span><h2>{ticket.origin} به {ticket.destination}</h2><dl><div><dt>حرکت</dt><dd>{ticketDate(ticket.departureAt)}</dd></div><div><dt>رسیدن</dt><dd>{ticketDate(ticket.arrivalAt)}</dd></div><div><dt>تعداد مسافران</dt><dd>{ticketNumber.format(seats)} نفر</dd></div><div><dt>قیمت هر نفر</dt><dd>{ticketNumber.format(ticket.price)} تومان</dd></div></dl><div className="ticket-checkout-total"><span>جمع کل</span><strong>{ticketNumber.format(ticket.price * seats)} تومان</strong></div><p className="ticket-help">قیمت نهایی هنگام ثبت در سرور بررسی می‌شود.</p></aside></div></>}
  </main></div>;
}
