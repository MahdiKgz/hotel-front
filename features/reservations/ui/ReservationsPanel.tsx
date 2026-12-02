"use client";
import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";
import { LuArrowLeft, LuBuilding2, LuChevronLeft, LuChevronRight, LuRefreshCw, LuSearch, LuTicket, LuX } from "react-icons/lu";
import { useGetPanelHotelReservationsQuery, useCancelReserveMutation } from "@/entities/Hotel/services/hotel.service";
import { usePanelTicketBookingsQuery, useCancelTicketBookingMutation } from "@/entities/Ticket/services/ticket.service";
import type { RootState } from "@/shared/configs/store";
import { persianDateLabel, iranToday } from "@/shared/lib/persian-date";
import { ticketDate, ticketError, ticketNumber } from "@/features/tickets/ui/ticket-format";
interface HotelReservation {
  id: number; userId: number; status: "RESERVED" | "CANCELLED"; totalPrice: string | number | null; startDate: string; endDate: string; note: string;
  hotel: { name: string; slug: string } | null;
  room: { name: string; price: number } | null;
  user: { fullName: string; phone: string } | null;
}
export default function ReservationsPanel({ initialType = "hotel", initialDemo = false }: { initialType?: "hotel" | "ticket"; initialDemo?: boolean }) {
  const profile = useSelector((state: RootState) => state.profile);
  const [type, setType] = useState<"hotel" | "ticket">(initialType);
  const [demo, setDemo] = useState(initialDemo);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [confirm, setConfirm] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [now] = useState(() => Date.now());
  const hotels = useGetPanelHotelReservationsQuery({ page, status }, { skip: type !== "hotel", refetchOnMountOrArgChange: true });
  const tickets = usePanelTicketBookingsQuery({ page, demo, status }, { skip: type !== "ticket", refetchOnMountOrArgChange: true });
  const [cancel, { isLoading: cancellingTicket }] = useCancelTicketBookingMutation();
  const [cancelHotel, { isLoading: cancellingHotel }] = useCancelReserveMutation();
  const cancelling = cancellingTicket || cancellingHotel;
  const query = type === "hotel" ? hotels : tickets;
  const hotelData = hotels.currentData as { data?: { reservations: HotelReservation[]; total: number } } | undefined;
  const total = (type === "hotel" ? hotelData?.data?.total : tickets.currentData?.data.total) || 0;
  const pages = Math.max(1, Math.ceil(total / 12));
  function changeType(next: "hotel" | "ticket") { setType(next); setStatus("all"); setPage(1); setConfirm(null); setNotice(""); setActionError(""); }
  async function cancelBooking(id: number) {
    setActionError(""); setNotice("");
    try { await (type === "hotel" ? cancelHotel(id) : cancel(id)).unwrap(); setConfirm(null); setNotice("رزرو لغو شد و ظرفیت آزاد شد."); }
    catch (error) { setActionError(ticketError(error)); }
  }
  return <div className="dashboard-inner-page reservations-panel">
    <div className="reservation-panel-heading"><div><h1>{profile.role === "ADMIN" ? "مدیریت رزروها" : "رزروهای من"}</h1><p>{profile.role === "ADMIN" ? "پیگیری رزروهای هتل و بلیت همه کاربران" : profile.role === "MANAGER" ? "رزروهای هتل شما و بلیت‌های شخصی" : "جزئیات سفرها و وضعیت رزروهای ثبت‌شده شما"}</p></div><Link className="reservation-button primary" href={type === "hotel" ? "/#search" : "/tickets"}><LuSearch /> رزرو جدید</Link></div>
    <div className="reservation-toolbar">
      <div className="reservation-type-tabs" role="group" aria-label="نوع رزرو"><button aria-pressed={type === "hotel"} onClick={() => changeType("hotel")}><LuBuilding2 /> هتل</button><button aria-pressed={type === "ticket"} onClick={() => changeType("ticket")}><LuTicket /> بلیت</button></div>
      <label>وضعیت<select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="all">همه وضعیت‌ها</option>{type === "hotel" ? <><option value="upcoming">رزرو آینده</option><option value="active">در حال اقامت</option><option value="past">پایان‌یافته</option><option value="CANCELLED">لغوشده</option></> : <><option value="RESERVED">رزروشده</option><option value="CANCELLED">لغوشده</option></>}</select></label>
      {type === "ticket" && <label>نوع داده<select value={String(demo)} onChange={e => { setDemo(e.target.value === "true"); setPage(1); setConfirm(null); }}><option value="false">رزروهای واقعی</option><option value="true">رزروهای آزمایشی</option></select></label>}
      <button className="reservation-button" disabled={query.isFetching} onClick={() => query.refetch()}><LuRefreshCw className={query.isFetching ? "ticket-spin" : ""} /> به‌روزرسانی</button>
    </div>
    {type === "ticket" && demo && <p className="reservation-notice">فقط رزروهای آزمایشی نمایش داده می‌شوند؛ این رزروها اعتبار سفر ندارند.</p>}
    {actionError && <p className="ticket-error" role="alert">{actionError}</p>}{notice && <p className="ticket-success" role="status">{notice}</p>}
    {query.isFetching ? <div className="reservation-panel-state" role="status"><LuRefreshCw className="ticket-spin" /><p>در حال دریافت رزروها…</p></div> : query.isError ? <div className="reservation-panel-state" role="alert"><h2>رزروها دریافت نشدند</h2><p>{ticketError(query.error)}</p><button className="reservation-button" onClick={() => query.refetch()}>تلاش دوباره</button></div> : total === 0 ? <div className="reservation-panel-state"><LuTicket /><h2>رزروی با این فیلتر وجود ندارد</h2><p>فیلتر وضعیت و نوع داده را بررسی کنید یا سفر تازه‌ای انتخاب کنید.</p></div> : <>
      <p className="reservation-count">{ticketNumber.format(total)} رزرو</p>
      <div className="reservation-panel-list">{type === "hotel" ? hotelData?.data?.reservations.map(item => {
        const state = item.status === "CANCELLED" ? "لغوشده" : item.endDate <= iranToday() ? "پایان‌یافته" : item.startDate <= iranToday() ? "در حال اقامت" : "رزرو آینده";
        return <article className="reservation-panel-card" key={item.id}><div className="reservation-card-head"><span className="reservation-card-icon"><LuBuilding2 /></span><div><small><bdi>HOMA-{String(item.id).padStart(6, "0")}</bdi></small><h2>{item.hotel?.name || "هتل"}</h2></div><span className="reservation-status">{state}</span></div>
          <dl><div><dt>اتاق</dt><dd>{item.room?.name || "—"}</dd></div><div><dt>ورود</dt><dd>{persianDateLabel(item.startDate)}</dd></div><div><dt>خروج</dt><dd>{persianDateLabel(item.endDate)}</dd></div><div><dt>رزروکننده</dt><dd>{item.user?.fullName || "—"}</dd></div><div><dt>شماره همراه</dt><dd><bdi>{item.user?.phone || "—"}</bdi></dd></div></dl>
          {item.totalPrice !== null && <p>مبلغ ثبت‌شده: {ticketNumber.format(Number(item.totalPrice))} تومان</p>}
          {item.note && <p className="reservation-note">{item.note}</p>}
          <div className="reservation-card-footer"><span>رزرو داخلی بدون پرداخت</span>{item.status === "RESERVED" && item.startDate > iranToday() && (item.userId === profile.id || profile.role === "ADMIN" || profile.role === "MANAGER") && <button className="reservation-button danger" disabled={cancelling} onClick={() => setConfirm(item.id)}><LuX /> لغو رزرو</button>}{item.hotel && <Link className="reservation-button" href={`/hotels/${item.hotel.slug}`}>مشاهده هتل <LuArrowLeft /></Link>}</div>{confirm === item.id && <div className="reservation-cancel"><p>این رزرو هتل لغو شود؟</p><button className="reservation-button danger" disabled={cancelling} onClick={() => cancelBooking(item.id)}>تأیید لغو</button><button className="reservation-button" disabled={cancelling} onClick={() => setConfirm(null)}>انصراف</button></div>}</article>;
      }) : tickets.currentData?.data.reservations.map(item => <article className="reservation-panel-card" key={item.id}>
        <div className="reservation-card-head"><span className="reservation-card-icon"><LuTicket /></span><div><small>{item.isDemo ? "بلیت آزمایشی" : "رزرو داخلی بلیت"}</small><h2>{item.ticket?.origin} به {item.ticket?.destination}</h2></div><span className={`reservation-status ${item.status === "CANCELLED" ? "cancelled" : ""}`}>{item.status === "CANCELLED" ? "لغوشده" : "رزروشده"}</span></div>
        <p className="reservation-reference">کد پیگیری: <bdi>{item.reference}</bdi></p><dl><div><dt>حرکت</dt><dd>{item.ticket ? ticketDate(item.ticket.departureAt) : "—"}</dd></div><div><dt>صندلی</dt><dd>{ticketNumber.format(item.seats)} نفر</dd></div><div><dt>رزروکننده</dt><dd>{item.passengerName}</dd></div><div><dt>همراه</dt><dd><bdi>{item.contactPhone}</bdi></dd></div><div><dt>مبلغ رزرو</dt><dd>{ticketNumber.format(Number(item.totalPrice))} تومان</dd></div></dl>
        <p className="reservation-note">مسافران: {item.passengers?.length ? item.passengers.slice().sort((a,b) => a.position - b.position).map(p => p.fullName).join("، ") : "نام مسافران در رزرو قدیمی ثبت نشده است"}</p><div className="reservation-card-footer"><span>بدون پرداخت و صدور بلیت</span>{item.userId === profile.id && item.status === "RESERVED" && item.ticket && new Date(item.ticket.departureAt).getTime() > now && <button className="reservation-button danger" disabled={cancelling} onClick={() => setConfirm(item.id)}><LuX /> لغو رزرو</button>}</div>
        {confirm === item.id && <div className="reservation-cancel"><p>رزرو این سفر لغو شود؟</p><button className="reservation-button danger" disabled={cancelling} onClick={() => cancelBooking(item.id)}>تأیید لغو</button><button className="reservation-button" disabled={cancelling} onClick={() => setConfirm(null)}>انصراف</button></div>}
      </article>)}</div>
      <nav className="reservation-pagination" aria-label="صفحه‌بندی رزروها"><button className="reservation-button" disabled={page <= 1} onClick={() => setPage(page - 1)}><LuChevronRight /> قبلی</button><span>صفحه {ticketNumber.format(page)} از {ticketNumber.format(pages)}</span><button className="reservation-button" disabled={page >= pages} onClick={() => setPage(page + 1)}>بعدی <LuChevronLeft /></button></nav>
    </>}
  </div>;
}
