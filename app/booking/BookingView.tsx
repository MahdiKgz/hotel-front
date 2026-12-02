"use client";
import { useRef } from "react";
import { createRequestId } from "@/shared/lib/request-id";

import PersianDatePicker from "@/shared/ui/PersianDatePicker";
import { addDays, iranToday, persianDateLabel } from "@/shared/lib/persian-date";
import Header from "@/widgets/landing/Header";
import { useGetLandingHotelQuery } from "@/entities/Landing/services/landing.service";
import { useCreateReserveMutation } from "@/entities/Hotel/services/hotel.service";
import { useGetMeQuery } from "@/entities/User/services/auth.service";
import { API_BASE_URL } from "@/shared/configs/api";
import { authHref } from "@/shared/configs/authRedirect";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBedDouble,
  LuCalendarDays,
  LuCheck,
  LuCircleAlert,
  LuCircleCheckBig,
  LuClock3,
  LuFileText,
  LuHotel,
  LuLockKeyhole,
  LuLogIn,
  LuMail,
  LuMapPin,
  LuPhone,
  LuRefreshCw,
  LuShieldCheck,
  LuUserPlus,
  LuUsers,
} from "react-icons/lu";

interface StayDetails {
  checkIn: string;
  checkOut: string;
  capacity: number;
}

interface BookingViewProps {
  hotelSlug: string;
  roomId: number;
  initialStay: StayDetails;
}

interface ReservationConfirmation {
  id: number;
  hotelId: number;
  roomId: number;
  startDate: string;
  endDate: string;
  note: string;
  createdAt: string;
  status: "RESERVED" | "CANCELLED";
  totalPrice: string | number;
}

interface ProfileResponse {
  data?: {
    user?: {
      fullName?: string;
      phone?: string;
      email?: string | null;
    };
  };
}

const priceFormatter = new Intl.NumberFormat("fa-IR");
const numberFormatter = new Intl.NumberFormat("fa-IR");
const backendOrigin = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

function localToday() { return iranToday(); }

function resolveImage(path?: string | null) {
  if (!path) return "/images/travel-hero.png";
  if (/^https?:\/\//i.test(path)) return path;
  return `${backendOrigin}/${path.replaceAll("\\", "/").replace(/^\/+/, "")}`;
}

function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  return Math.max(
    0,
    Math.round(
      (new Date(`${checkOut}T00:00:00`).getTime() -
        new Date(`${checkIn}T00:00:00`).getTime()) /
        86_400_000,
    ),
  );
}

function apiError(error: unknown) {
  if (!error || typeof error !== "object") return "ثبت رزرو انجام نشد. دوباره تلاش کنید.";
  const candidate = error as { data?: { message?: string }; error?: string };
  return candidate.data?.message || candidate.error || "ثبت رزرو انجام نشد. دوباره تلاش کنید.";
}

export default function BookingView({ hotelSlug, roomId, initialStay }: BookingViewProps) {
  const [authState, setAuthState] = useState<"checking" | "guest" | "signed-in">("checking");
  const [stay, setStay] = useState(initialStay);
  const request = useRef<{ payload: string; id: string } | null>(null);
  const inFlight = useRef(false);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmation, setConfirmation] = useState<ReservationConfirmation | null>(null);
  const today = useMemo(() => localToday(), []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAuthState(sessionStorage.getItem("authToken") ? "signed-in" : "guest");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const completeDates = Boolean(stay.checkIn && stay.checkOut && stay.checkIn < stay.checkOut);
  const { data: hotelResponse, isLoading: hotelLoading, isError: hotelError } =
    useGetLandingHotelQuery(
      {
        slug: hotelSlug,
        capacity: stay.capacity,
        checkIn: completeDates ? stay.checkIn : undefined,
        checkOut: completeDates ? stay.checkOut : undefined,
      },
      { skip: !hotelSlug },
    );
  const { data: profileData, isLoading: profileLoading } = useGetMeQuery(undefined, {
    skip: authState !== "signed-in",
  });
  const [createReserve, { isLoading: isSubmitting }] = useCreateReserveMutation();

  const hotel = hotelResponse?.data.hotel;
  const room = hotel?.rooms.find((candidate) => candidate.id === roomId);
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  const total = room ? room.price * nights : 0;
  const profile = (profileData as ProfileResponse | undefined)?.data?.user;

  const returnPath = useMemo(() => {
    const params = new URLSearchParams({
      hotel: hotelSlug,
      room: String(roomId),
      capacity: String(initialStay.capacity),
    });
    if (initialStay.checkIn) params.set("checkIn", initialStay.checkIn);
    if (initialStay.checkOut) params.set("checkOut", initialStay.checkOut);
    return `/booking?${params.toString()}`;
  }, [hotelSlug, initialStay, roomId]);

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    if (!stay.checkIn || !stay.checkOut) {
      setFormError("برای ادامه، تاریخ ورود و خروج را انتخاب کنید.");
      return;
    }
    if (stay.checkIn < today) {
      setFormError("تاریخ ورود نمی‌تواند در گذشته باشد.");
      return;
    }
    if (stay.checkIn >= stay.checkOut) {
      setFormError("تاریخ خروج باید بعد از تاریخ ورود باشد.");
      return;
    }
    if (!hotel || !room) {
      setFormError("اتاق انتخاب‌شده برای این تاریخ در دسترس نیست.");
      return;
    }

    const payload = JSON.stringify([hotel.id, room.id, stay.checkIn, stay.checkOut, note.trim(), stay.capacity, room.price]);
    const requestId = request.current?.payload === payload ? request.current.id : createRequestId();
    request.current = { payload, id: requestId };
    inFlight.current = true;
    setFormError("");
    try {
      const response = (await createReserve({
        requestId,
        expectedUnitPrice: room.price,
        guests: stay.capacity,
        hotelId: hotel.id,
        roomId: room.id,
        startDate: stay.checkIn,
        endDate: stay.checkOut,
        note: note.trim(),
      }).unwrap()) as { data: { reservation: ReservationConfirmation } };
      setConfirmation(response.data.reservation);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setFormError(apiError(error));
    } finally { inFlight.current = false; }
  }

  if (!hotelSlug || !roomId) {
    return (
      <div className="landing-page booking-page">
        <Header />
        <main className="booking-state-page">
          <LuCircleAlert />
          <h1>اطلاعات رزرو کامل نیست</h1>
          <p>ابتدا یک هتل و اتاق را از نتایج جستجو انتخاب کنید.</p>
          <Link href="/#search">جستجوی هتل‌ها <LuArrowLeft /></Link>
        </main>
      </div>
    );
  }

  if (authState === "checking" || hotelLoading) {
    return (
      <div className="landing-page booking-page">
        <Header />
        <main className="booking-state-page loading"><LuRefreshCw /><h1>در حال آماده‌سازی رزرو شما…</h1></main>
      </div>
    );
  }

  if (authState === "guest") {
    return (
      <div className="landing-page booking-page">
        <Header />
        <main className="booking-auth-gate">
          <div className="booking-steps"><span className="done"><LuCheck /> انتخاب اتاق</span><i /><span className="active">۲ ورود به حساب</span><i /><span>۳ تأیید رزرو</span></div>
          <section>
            <div className="auth-gate-icon"><LuLockKeyhole /></div>
            <span>اتاق انتخابی شما حفظ شده است</span>
            <h1>برای ادامه وارد حساب هُما شوید</h1>
            <p>پس از ورود، مستقیم به همین صفحه برمی‌گردید و می‌توانید رزرو را نهایی کنید.</p>
            <div>
              <Link className="primary" href={authHref("/login", returnPath)}><LuLogIn /> ورود به حساب</Link>
              <Link href={authHref("/register", returnPath)}><LuUserPlus /> ساخت حساب جدید</Link>
            </div>
            <small><LuShieldCheck /> اطلاعات رزرو و حساب شما با اتصال امن محافظت می‌شود.</small>
          </section>
        </main>
      </div>
    );
  }

  if (hotelError || !hotel || !room) {
    return (
      <div className="landing-page booking-page">
        <Header />
        <main className="booking-state-page">
          <LuBedDouble />
          <h1>این اتاق دیگر در دسترس نیست</h1>
          <p>ممکن است ظرفیت اتاق یا تاریخ انتخابی تغییر کرده باشد.</p>
          <Link href={`/hotels/${encodeURIComponent(hotelSlug)}`}>انتخاب اتاق دیگر <LuArrowLeft /></Link>
        </main>
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="landing-page booking-page">
        <Header />
        <main className="booking-confirmation-page">
          <section className="confirmation-card">
            <div className="confirmation-icon"><LuCircleCheckBig /></div>
            <span>{confirmation.status === "CANCELLED" ? "این درخواست قبلاً لغو شده است" : "رزرو داخلی با موفقیت ثبت شد"}</span>
            <h1>سفر خوبی داشته باشید!</h1>
            <p>رزرو داخلی {hotel.name} در حساب شما ذخیره شد؛ پرداختی دریافت نشده است.</p>
            <div className="confirmation-code"><small>شماره پیگیری هُما</small><strong>HOMA-{String(confirmation.id).padStart(6, "0")}</strong></div>
            <div className="confirmation-details">
              <div><LuHotel /><span><small>هتل و اتاق</small><strong>{hotel.name} — {room.name}</strong></span></div>
              <div><LuCalendarDays /><span><small>تاریخ اقامت</small><strong>{persianDateLabel(confirmation.startDate)} تا {persianDateLabel(confirmation.endDate)}</strong></span></div>
              <div><LuUsers /><span><small>مهمانان</small><strong>{numberFormatter.format(stay.capacity)} نفر، {numberFormatter.format(nights)} شب</strong></span></div>
            </div>
            <p>مبلغ ثبت‌شده: {priceFormatter.format(Number(confirmation.totalPrice))} تومان؛ بدون پرداخت</p>
            <div className="confirmation-actions">
              <Link className="primary" href="/dashboard/reserves">مشاهده رزروهای من <LuArrowLeft /></Link>
              <Link href="/">بازگشت به صفحه اصلی</Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const cover = resolveImage(hotel.cover || hotel.images[0]?.url);

  return (
    <div className="landing-page booking-page">
      <Header />
      <main className="booking-shell">
        <div className="booking-steps"><span className="done"><LuCheck /> انتخاب اتاق</span><i /><span className="done"><LuCheck /> ورود به حساب</span><i /><span className="active">۳ تأیید رزرو</span></div>
        <div className="booking-page-title"><div><span>آخرین مرحله</span><h1>بررسی و تأیید رزرو</h1><p>جزئیات اقامت را یک‌بار بررسی کنید.</p></div><Link href={`/hotels/${hotel.slug}`}><LuArrowRight /> بازگشت به هتل</Link></div>

        <div className="booking-review-layout">
          <form id="hotel-booking-form" className="booking-review-form" onSubmit={submitBooking}>
            <section className="review-section">
              <div className="review-section-heading"><span>۱</span><div><h2>تاریخ و مهمانان</h2><p>اطلاعات اقامت را تکمیل کنید.</p></div></div>
              <div className="review-field-grid">
                <label><span>تاریخ ورود</span><PersianDatePicker label="تاریخ ورود" min={today} value={stay.checkIn} disabled={isSubmitting} onChange={checkIn => { setFormError(""); setStay(current => ({ ...current, checkIn, checkOut: current.checkOut && current.checkOut <= checkIn ? "" : current.checkOut })); }} /></label>
                <label><span>تاریخ خروج</span><PersianDatePicker label="تاریخ خروج" min={stay.checkIn ? addDays(stay.checkIn, 1) : today} value={stay.checkOut} disabled={isSubmitting} onChange={checkOut => { setFormError(""); setStay(current => ({ ...current, checkOut })); }} /></label>
                <label><span>تعداد مهمان</span><span className="review-input"><LuUsers /><select value={stay.capacity} onChange={(event) => setStay((current) => ({ ...current, capacity: Number(event.target.value) }))}>{Array.from({ length: Math.max(room.capacity, 1) }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{numberFormatter.format(count)} مهمان</option>)}</select></span></label>
              </div>
            </section>

            <section className="review-section">
              <div className="review-section-heading"><span>۲</span><div><h2>اطلاعات رزروکننده</h2><p>تأیید رزرو برای این اطلاعات ثبت می‌شود.</p></div></div>
              {profileLoading ? <div className="profile-loading"><LuRefreshCw /> در حال دریافت اطلاعات حساب…</div> : (
                <div className="booking-profile-card">
                  <div><span><LuUsers /></span><p><small>نام و نام خانوادگی</small><strong>{profile?.fullName || "کاربر هُما"}</strong></p></div>
                  <div><span><LuPhone /></span><p><small>شماره همراه</small><strong>{profile?.phone || "—"}</strong></p></div>
                  <div><span><LuMail /></span><p><small>ایمیل</small><strong>{profile?.email || "ثبت نشده"}</strong></p></div>
                </div>
              )}
            </section>

            <section className="review-section">
              <div className="review-section-heading"><span>۳</span><div><h2>درخواست از هتل</h2><p>درخواست‌ها به هتل منتقل می‌شوند، اما تضمین‌شده نیستند.</p></div></div>
              <label className="booking-note"><LuFileText /><textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} placeholder="مثلاً اتاق در طبقه بالا یا تخت اضافه…" /><small>{numberFormatter.format(note.length)} / ۵۰۰</small></label>
            </section>

            <section className="booking-policy"><LuShieldCheck /><div><strong>قوانین رزرو و کنسلی</strong><p>با تأیید رزرو، قوانین هتل و شرایط کنسلی را می‌پذیرید. در این نسخه پرداختی دریافت نمی‌شود و رزرو مستقیماً ثبت خواهد شد.</p></div></section>
            {formError && <p className="review-error" role="alert"><LuCircleAlert /> {formError}</p>}
            <button className="mobile-submit-booking" type="submit" disabled={isSubmitting}>{isSubmitting ? <LuRefreshCw /> : <LuLockKeyhole />}{isSubmitting ? "در حال ثبت رزرو…" : "تأیید و ثبت رزرو"}</button>
          </form>

          <aside className="booking-review-aside">
            <div className="review-hotel-cover" style={{ backgroundImage: `url(${JSON.stringify(cover)})` }}><span>{numberFormatter.format(hotel.stars)} ستاره</span></div>
            <div className="review-hotel-copy"><small>{hotel.province?.name || "ایران"}</small><h2>{hotel.name}</h2><p><LuMapPin /> {hotel.address}</p></div>
            <div className="review-room"><span><LuBedDouble /></span><div><small>اتاق انتخابی</small><strong>{room.name}</strong><p>ظرفیت تا {numberFormatter.format(room.capacity)} مهمان</p></div></div>
            <div className="review-stay-summary">
              <div><span><LuCalendarDays /> ورود</span><strong>{persianDateLabel(stay.checkIn) || "انتخاب نشده"}</strong></div>
              <div><span><LuCalendarDays /> خروج</span><strong>{persianDateLabel(stay.checkOut) || "انتخاب نشده"}</strong></div>
              <div><span><LuClock3 /> مدت اقامت</span><strong>{nights ? `${numberFormatter.format(nights)} شب` : "—"}</strong></div>
            </div>
            <div className="review-price-lines"><div><span>قیمت اتاق × {numberFormatter.format(nights || 0)} شب</span><strong>{priceFormatter.format(total)} تومان</strong></div><div><span>مالیات و کارمزد</span><strong className="free">رایگان</strong></div></div>
            <div className="review-total"><span>مبلغ نهایی</span><strong>{priceFormatter.format(total)} <small>تومان</small></strong></div>
            <button className="submit-booking" type="submit" form="hotel-booking-form" disabled={isSubmitting}>{isSubmitting ? <LuRefreshCw /> : <LuLockKeyhole />}{isSubmitting ? "در حال ثبت رزرو…" : "تأیید و ثبت رزرو"}</button>
            <p className="secure-booking"><LuLockKeyhole /> ثبت رزرو امن با هُما</p>
          </aside>
        </div>
      </main>
    </div>
  );
}
