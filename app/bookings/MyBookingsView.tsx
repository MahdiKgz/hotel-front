"use client";

import { persianDateLabel, iranToday } from "@/shared/lib/persian-date";
import Header from "@/widgets/landing/Header";
import {
  useCancelMyReservationMutation,
  useGetMyReservationsQuery,
} from "@/entities/Hotel/services/hotel.service";
import { API_BASE_URL } from "@/shared/configs/api";
import { authHref } from "@/shared/configs/authRedirect";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LuArrowLeft,
  LuBedDouble,
  LuCalendarDays,
  LuCircleAlert,
  LuCircleCheckBig,
  LuClock3,
  LuHotel,
  LuLockKeyhole,
  LuMapPin,
  LuRefreshCw,
  LuSearch,
  LuTrash2,
  LuUsers,
} from "react-icons/lu";

interface CustomerReservation {
  id: number;
  status: "RESERVED" | "CANCELLED";
  totalPrice: string | number | null;
  startDate: string;
  endDate: string;
  note: string;
  createdAt: string;
  hotel: {
    id: number;
    name: string;
    slug: string;
    cover: string | null;
    address: string;
    stars: string | number;
  };
  room: {
    id: number;
    name: string;
    slug: string;
    capacity: number;
    price: number;
  };
}

const priceFormatter = new Intl.NumberFormat("fa-IR");
const numberFormatter = new Intl.NumberFormat("fa-IR");
const backendOrigin = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

function resolveImage(path?: string | null) {
  if (!path) return "/images/travel-hero.png";
  if (/^https?:\/\//i.test(path)) return path;
  return `${backendOrigin}/${path.replaceAll("\\", "/").replace(/^\/+/, "")}`;
}

function nightCount(start: string, end: string) {
  return Math.max(
    1,
    Math.round(
      (new Date(`${end}T00:00:00`).getTime() - new Date(`${start}T00:00:00`).getTime()) /
        86_400_000,
    ),
  );
}

function reservationStatus(reservation: CustomerReservation) {
  if (reservation.status === "CANCELLED") return { label: "لغوشده", className: "cancelled" };
  const today = iranToday();
  if (reservation.endDate <= today) return { label: "پایان‌یافته", className: "past" };
  if (reservation.startDate <= today) return { label: "در حال اقامت", className: "active" };
  return { label: "رزرو آینده", className: "upcoming" };
}

export default function MyBookingsView() {
  const [authState, setAuthState] = useState<"checking" | "guest" | "signed-in">("checking");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAuthState(sessionStorage.getItem("authToken") ? "signed-in" : "guest");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const { data, isLoading, isError, refetch } = useGetMyReservationsQuery(undefined, {
    skip: authState !== "signed-in",
  });
  const [cancelReservation, cancelState] = useCancelMyReservationMutation();
  const reservations = ((data as { data?: { reserves?: CustomerReservation[] } } | undefined)?.data?.reserves || []);

  async function cancelBooking(reservation: CustomerReservation) {
    const accepted = window.confirm(`رزرو ${reservation.hotel.name} لغو شود؟`);
    if (!accepted) return;
    setActionError("");
    try {
      await cancelReservation(reservation.id).unwrap();
    } catch (error) {
      const candidate = error as { data?: { message?: string } };
      setActionError(candidate.data?.message || "لغو رزرو انجام نشد.");
    }
  }

  if (authState === "checking" || isLoading) {
    return <div className="landing-page booking-page"><Header /><main className="booking-state-page loading"><LuRefreshCw /><h1>در حال دریافت رزروهای شما…</h1></main></div>;
  }

  if (authState === "guest") {
    return (
      <div className="landing-page booking-page">
        <Header />
        <main className="booking-state-page">
          <LuLockKeyhole />
          <h1>برای دیدن رزروها وارد شوید</h1>
          <p>تمام سفرهای آینده و قبلی شما در حساب هُما نگهداری می‌شود.</p>
          <Link href={authHref("/login", "/bookings")}>ورود به حساب <LuArrowLeft /></Link>
        </main>
      </div>
    );
  }

  return (
    <div className="landing-page booking-page">
      <Header />
      <main className="my-bookings-shell">
        <div className="my-bookings-heading"><div><span>حساب کاربری</span><h1>رزروهای من</h1><p>سفرهای آینده و سوابق اقامت شما</p></div><Link href="/#search"><LuSearch /> رزرو هتل جدید</Link></div>
        <nav className="ticket-bookings-nav" aria-label="رزروهای من"><span className="ticket-badge">رزروهای هتل</span><Link className="ticket-secondary" href="/tickets/bookings">رزروهای بلیت</Link></nav>
        {actionError && <p className="bookings-action-error"><LuCircleAlert /> {actionError}</p>}
        {isError ? (
          <div className="bookings-empty"><LuCircleAlert /><h2>رزروها دریافت نشدند</h2><p>ارتباط با سرور برقرار نشد.</p><button type="button" onClick={() => refetch()}>تلاش دوباره</button></div>
        ) : reservations.length === 0 ? (
          <div className="bookings-empty"><LuHotel /><h2>هنوز رزروی ندارید</h2><p>هتل مناسب را پیدا کنید و اولین سفر خود را بسازید.</p><Link href="/#search">جستجوی هتل‌ها <LuArrowLeft /></Link></div>
        ) : (
          <div className="customer-booking-list">
            {reservations.map((reservation) => {
              const status = reservationStatus(reservation);
              const nights = nightCount(reservation.startDate, reservation.endDate);
              const total = reservation.totalPrice === null ? null : Number(reservation.totalPrice);
              return (
                <article className="customer-booking-card" key={reservation.id}>
                  <div className="customer-booking-image" style={{ backgroundImage: `url(${JSON.stringify(resolveImage(reservation.hotel.cover))})` }}><span className={`booking-status ${status.className}`}>{status.className === "upcoming" ? <LuClock3 /> : <LuCircleCheckBig />}{status.label}</span></div>
                  <div className="customer-booking-copy">
                    <div className="booking-card-title"><div><small>HOMA-{String(reservation.id).padStart(6, "0")}</small><h2>{reservation.hotel.name}</h2></div><span>{numberFormatter.format(Number(reservation.hotel.stars))} ستاره</span></div>
                    <p className="booking-card-address"><LuMapPin /> {reservation.hotel.address}</p>
                    <div className="booking-card-facts"><div><LuBedDouble /><span><small>اتاق</small><strong>{reservation.room.name}</strong></span></div><div><LuCalendarDays /><span><small>تاریخ اقامت</small><strong>{persianDateLabel(reservation.startDate)} تا {persianDateLabel(reservation.endDate)}</strong></span></div><div><LuUsers /><span><small>مدت اقامت</small><strong>{numberFormatter.format(nights)} شب</strong></span></div></div>
                    <div className="booking-card-footer"><div><small>مبلغ رزرو</small><strong>{total === null ? "مبلغ رزرو قدیمی ثبت نشده" : `${priceFormatter.format(total)} تومان`}</strong></div><div className="booking-card-actions"><Link href={`/hotels/${reservation.hotel.slug}`}>مشاهده هتل</Link>{status.className === "upcoming" && <button type="button" disabled={cancelState.isLoading} onClick={() => cancelBooking(reservation)}><LuTrash2 /> لغو رزرو</button>}</div></div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
