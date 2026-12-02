"use client";

import { addDays, iranToday } from "@/shared/lib/persian-date";
import PersianDatePicker from "@/shared/ui/PersianDatePicker";
import Header from "@/widgets/landing/Header";
import { useGetLandingHotelQuery } from "@/entities/Landing/services/landing.service";
import type { LandingHotel, LandingRoom } from "@/entities/Landing/types/landing.types";
import { API_BASE_URL } from "@/shared/configs/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBath,
  LuBedDouble,
  LuBuilding2,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuCircleAlert,
  LuCircleCheckBig,
  LuCircleParking,
  LuClock3,
  LuCoffee,
  LuCopy,
  LuDumbbell,
  LuHeart,
  LuImage,
  LuInfo,
  LuMapPin,
  LuNavigation,
  LuRefreshCw,
  LuShare2,
  LuShieldCheck,
  LuSparkles,
  LuStar,
  LuTrainFront,
  LuUsers,
  LuUtensils,
  LuWifi,
  LuWaves,
  LuX,
} from "react-icons/lu";

interface StaySearch {
  checkIn: string;
  checkOut: string;
  capacity: number;
}

interface HotelDetailViewProps {
  slug: string;
  initialSearch: StaySearch;
}

const priceFormatter = new Intl.NumberFormat("fa-IR");
const numberFormatter = new Intl.NumberFormat("fa-IR");
const backendOrigin = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

function localToday() { return iranToday(); }

function dayAfter(value: string) {
  if (!value) return localToday();
  return addDays(value, 1);
}

function resolveImage(path?: string | null) {
  if (!path) return "/images/travel-hero.png";
  if (/^https?:\/\//i.test(path)) return path;
  return `${backendOrigin}/${path.replaceAll("\\", "/").replace(/^\/+/, "")}`;
}

function hotelGallery(hotel: LandingHotel) {
  const paths = [
    hotel.cover,
    ...hotel.images
      .slice()
      .sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.order - b.order)
      .map((image) => image.url),
  ].filter((path): path is string => Boolean(path));
  const unique = [...new Set(paths)].map(resolveImage);
  return unique.length ? unique : [resolveImage(null)];
}

function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(`${checkIn}T00:00:00`).getTime();
  const end = new Date(`${checkOut}T00:00:00`).getTime();
  return Math.max(1, Math.round((end - start) / 86_400_000));
}

function AmenityIcon({ title }: { title: string }) {
  if (title.includes("اینترنت")) return <LuWifi />;
  if (title.includes("استخر")) return <LuWaves />;
  if (title.includes("پارک")) return <LuCircleParking />;
  if (title.includes("صبحانه")) return <LuCoffee />;
  if (title.includes("رستوران")) return <LuUtensils />;
  if (title.includes("ورزش")) return <LuDumbbell />;
  if (title.includes("ترانسفر")) return <LuNavigation />;
  return <LuSparkles />;
}

function HotelDetailSkeleton() {
  return (
    <div className="hotel-detail-shell hotel-detail-skeleton" aria-label="در حال دریافت اطلاعات هتل">
      <div className="skeleton-line short" />
      <div className="skeleton-line title" />
      <div className="skeleton-gallery" />
      <div className="skeleton-layout">
        <div className="skeleton-panel" />
        <div className="skeleton-panel small" />
      </div>
    </div>
  );
}

function RoomCard({
  room,
  selected,
  onSelect,
}: {
  room: LandingRoom;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <article className={selected ? "detail-room-card selected" : "detail-room-card"}>
      <div className="room-visual" aria-hidden="true">
        <LuBedDouble />
        <span>اتاق منتخب هُما</span>
      </div>
      <div className="room-copy">
        <div className="room-title-row">
          <div>
            <span>رزرو بدون واسطه</span>
            <h3>{room.name}</h3>
          </div>
          {selected && <LuCircleCheckBig aria-label="اتاق انتخاب‌شده" />}
        </div>
        <div className="room-feature-list">
          <span><LuUsers /> ظرفیت {numberFormatter.format(room.capacity)} مهمان</span>
          <span><LuBath /> {numberFormatter.format(room.bathService || 1)} سرویس حمام</span>
          {Boolean(room.balcony) && <span><LuSparkles /> بالکن اختصاصی</span>}
        </div>
        <p>{room.description || "اتاقی راحت با چیدمان استاندارد، نظافت روزانه و امکانات کامل اقامت."}</p>
      </div>
      <div className="room-price-box">
        <small>هر شب برای اتاق</small>
        <strong>{priceFormatter.format(room.price)}</strong>
        <span>تومان</span>
        <button type="button" onClick={onSelect}>
          {selected ? "انتخاب شده" : "انتخاب اتاق"}
        </button>
      </div>
    </article>
  );
}

export default function HotelDetailView({ slug, initialSearch }: HotelDetailViewProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialSearch);
  const [submitted, setSubmitted] = useState(initialSearch);
  const [validationError, setValidationError] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const today = useMemo(() => localToday(), []);

  const hasCompleteDates = Boolean(submitted.checkIn && submitted.checkOut);
  const queryArgs = useMemo(
    () => ({
      slug,
      capacity: submitted.capacity,
      checkIn: hasCompleteDates ? submitted.checkIn : undefined,
      checkOut: hasCompleteDates ? submitted.checkOut : undefined,
    }),
    [hasCompleteDates, slug, submitted],
  );
  const { data, isLoading, isFetching, isError, refetch } =
    useGetLandingHotelQuery(queryArgs);
  const hotel = data?.data.hotel;
  const gallery = useMemo(() => (hotel ? hotelGallery(hotel) : []), [hotel]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowLeft") {
        setLightboxIndex((current) =>
          current === null ? null : (current + 1) % gallery.length,
        );
      }
      if (event.key === "ArrowRight") {
        setLightboxIndex((current) =>
          current === null ? null : (current - 1 + gallery.length) % gallery.length,
        );
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [gallery.length, lightboxIndex]);

  const effectiveSelectedRoomId =
    selectedRoomId && hotel?.rooms.some((room) => room.id === selectedRoomId)
      ? selectedRoomId
      : hotel?.rooms[0]?.id || null;
  const selectedRoom =
    hotel?.rooms.find((room) => room.id === effectiveSelectedRoomId) || null;
  const nights = nightsBetween(submitted.checkIn, submitted.checkOut);
  const stayTotal = selectedRoom ? selectedRoom.price * nights : null;
  const bookingHref = useMemo(() => {
    if (!hotel || !selectedRoom) return "/booking";
    const params = new URLSearchParams({
      hotel: hotel.slug,
      room: String(selectedRoom.id),
      capacity: String(submitted.capacity),
    });
    if (submitted.checkIn) params.set("checkIn", submitted.checkIn);
    if (submitted.checkOut) params.set("checkOut", submitted.checkOut);
    return `/booking?${params.toString()}`;
  }, [hotel, selectedRoom, submitted]);

  function updateDraft<K extends keyof StaySearch>(key: K, value: StaySearch[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function submitAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((draft.checkIn && !draft.checkOut) || (!draft.checkIn && draft.checkOut)) {
      setValidationError("تاریخ ورود و خروج را با هم انتخاب کنید.");
      return;
    }
    if (draft.checkIn && draft.checkOut && draft.checkIn >= draft.checkOut) {
      setValidationError("تاریخ خروج باید بعد از تاریخ ورود باشد.");
      return;
    }
    setValidationError("");
    setSubmitted(draft);
  }

  async function shareHotel() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: hotel?.name, url });
        setShareMessage("اشتراک‌گذاری شد");
      } else {
        await navigator.clipboard.writeText(url);
        setShareMessage("لینک کپی شد");
      }
    } catch {
      setShareMessage("");
    }
    window.setTimeout(() => setShareMessage(""), 2200);
  }

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  if (isLoading) {
    return (
      <div className="landing-page hotel-detail-page">
        <Header />
        <HotelDetailSkeleton />
      </div>
    );
  }

  if (isError || !hotel) {
    return (
      <div className="landing-page hotel-detail-page">
        <Header />
        <main className="hotel-detail-error">
          <LuCircleAlert />
          <span>صفحه هتل در دسترس نیست</span>
          <h1>اطلاعات این هتل پیدا نشد</h1>
          <p>ممکن است هتل حذف شده باشد یا ارتباط با سرور موقتاً برقرار نباشد.</p>
          <div>
            <button type="button" onClick={() => refetch()}><LuRefreshCw /> تلاش دوباره</button>
            <Link href="/">بازگشت به جستجو</Link>
          </div>
        </main>
      </div>
    );
  }

  const coordinates = hotel.geometry?.coordinates;
  const mapHref = coordinates
    ? `https://www.openstreetmap.org/?mlat=${coordinates[1]}&mlon=${coordinates[0]}#map=16/${coordinates[1]}/${coordinates[0]}`
    : null;

  return (
    <div className="landing-page hotel-detail-page">
      <Header />
      <main>
        <div className="hotel-detail-shell">
          <div className="hotel-breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">صفحه اصلی</Link>
            <LuChevronLeft />
            <Link href="/#search">هتل‌ها</Link>
            <LuChevronLeft />
            <span>{hotel.name}</span>
          </div>

          <section className="hotel-detail-heading">
            <div>
              <div className="detail-star-row">
                {Array.from({ length: hotel.stars }, (_, index) => <LuStar key={index} />)}
                <span>هتل {numberFormatter.format(hotel.stars)} ستاره</span>
              </div>
              <h1>{hotel.name}</h1>
              <p><LuMapPin /> {hotel.address}</p>
            </div>
            <div className="hotel-heading-actions">
              <button type="button" onClick={shareHotel} aria-label="اشتراک‌گذاری هتل">
                {shareMessage ? <LuCopy /> : <LuShare2 />}
                <span>{shareMessage || "اشتراک‌گذاری"}</span>
              </button>
              <button
                type="button"
                className={favorite ? "active" : ""}
                onClick={() => setFavorite((current) => !current)}
                aria-pressed={favorite}
              >
                <LuHeart />
                <span>{favorite ? "ذخیره شد" : "ذخیره"}</span>
              </button>
            </div>
          </section>

          <section className={`hotel-gallery count-${Math.min(gallery.length, 5)}`} aria-label="تصاویر هتل">
            {gallery.slice(0, 5).map((image, index) => (
              <button
                key={image}
                type="button"
                className={index === 0 ? "gallery-main" : "gallery-small"}
                style={{ backgroundImage: `url(${JSON.stringify(image)})` }}
                onClick={() => setLightboxIndex(index)}
                aria-label={`نمایش تصویر ${numberFormatter.format(index + 1)} از ${hotel.name}`}
              >
                {index === Math.min(gallery.length, 5) - 1 && gallery.length > 1 && (
                  <span><LuImage /> مشاهده {numberFormatter.format(gallery.length)} تصویر</span>
                )}
              </button>
            ))}
            {gallery.length === 1 && (
              <div className="gallery-placeholder-copy">
                <LuBuilding2 />
                <strong>{hotel.name}</strong>
                <span>تصاویر بیشتر به‌زودی اضافه می‌شود</span>
              </div>
            )}
          </section>

          <nav className="hotel-detail-nav" aria-label="بخش‌های اطلاعات هتل">
            <a href="#overview">معرفی</a>
            <a href="#amenities">امکانات</a>
            <a href="#rooms">اتاق‌ها</a>
            <a href="#location">موقعیت</a>
            <a href="#rules">قوانین</a>
          </nav>

          <div className="hotel-detail-layout">
            <div className="hotel-detail-content">
              <section className="hotel-info-section" id="overview">
                <span className="detail-eyebrow">درباره اقامتگاه</span>
                <h2>معرفی {hotel.name}</h2>
                <p className="hotel-description">
                  {hotel.description || `${hotel.name} در ${hotel.province?.name || "ایران"}، اقامتی آرام و دسترسی مناسب به نقاط مهم شهر را برای مهمانان فراهم می‌کند.`}
                </p>
                <div className="hotel-quick-facts">
                  <div><span><LuClock3 /></span><strong>پذیرش شبانه‌روزی</strong><small>پاسخ‌گویی در تمام ساعات</small></div>
                  <div><span><LuShieldCheck /></span><strong>رزرو مطمئن</strong><small>تضمین قیمت و پشتیبانی هُما</small></div>
                  <div><span><LuTrainFront /></span><strong>{hotel.metroAccess === "YES" ? "نزدیک به مترو" : "دسترسی شهری"}</strong><small>{hotel.metroAccess === "YES" ? "رفت‌وآمد آسان با مترو" : "مناسب برای تاکسی و خودرو"}</small></div>
                </div>
              </section>

              <section className="hotel-info-section" id="amenities">
                <span className="detail-eyebrow">خدمات در دسترس</span>
                <h2>امکانات هتل</h2>
                {hotel.amenities.length ? (
                  <div className="detail-amenity-grid">
                    {hotel.amenities.map((amenity) => (
                      <article key={amenity.id}>
                        <span><AmenityIcon title={amenity.title} /></span>
                        <div>
                          <strong>{amenity.title}</strong>
                          <small>{amenity.description || "این خدمت برای مهمانان هتل ارائه می‌شود."}</small>
                        </div>
                        <LuCheck />
                      </article>
                    ))}
                  </div>
                ) : <p className="detail-empty-note">فهرست امکانات این هتل هنوز ثبت نشده است.</p>}
              </section>

              <section className="hotel-info-section room-section" id="rooms">
                <div className="section-title-with-status">
                  <div>
                    <span className="detail-eyebrow">انتخاب اقامت</span>
                    <h2>اتاق‌های قابل رزرو</h2>
                  </div>
                  {isFetching && <span className="availability-loading"><LuRefreshCw /> در حال بررسی</span>}
                </div>
                {hotel.rooms.length ? (
                  <div className="detail-room-list">
                    {hotel.rooms.map((room) => (
                      <RoomCard
                        key={room.id}
                        room={room}
                        selected={room.id === effectiveSelectedRoomId}
                        onSelect={() => setSelectedRoomId(room.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="no-room-state">
                    <LuBedDouble />
                    <div><strong>برای این شرایط اتاقی باقی نمانده است</strong><span>تاریخ یا تعداد مهمانان را تغییر دهید و دوباره بررسی کنید.</span></div>
                  </div>
                )}
              </section>

              <section className="hotel-info-section" id="location">
                <span className="detail-eyebrow">روی نقشه</span>
                <h2>موقعیت هتل</h2>
                <div className="hotel-location-card">
                  <div className="map-preview">
                    <div className="map-road road-one" />
                    <div className="map-road road-two" />
                    <div className="map-pin"><LuMapPin /><span>{hotel.name}</span></div>
                  </div>
                  <div className="location-copy">
                    <span><LuMapPin /></span>
                    <div><strong>{hotel.address}</strong><small>{hotel.province?.name || "ایران"}</small></div>
                    {mapHref && <a href={mapHref} target="_blank" rel="noreferrer">مسیریابی <LuArrowLeft /></a>}
                  </div>
                </div>
              </section>

              <section className="hotel-info-section" id="rules">
                <span className="detail-eyebrow">پیش از رزرو</span>
                <h2>قوانین و ساعت اقامت</h2>
                <div className="hotel-rules-grid">
                  <div><LuClock3 /><span><small>زمان ورود</small><strong>از ساعت ۱۴:۰۰</strong></span></div>
                  <div><LuClock3 /><span><small>زمان خروج</small><strong>تا ساعت ۱۲:۰۰</strong></span></div>
                </div>
                <div className="hotel-rule-note"><LuInfo /><p>برای پذیرش، همراه داشتن کارت شناسایی معتبر مهمانان الزامی است. شرایط کنسلی بر اساس تاریخ و اتاق انتخابی پیش از پرداخت نمایش داده می‌شود.</p></div>
              </section>
            </div>

            <aside className="hotel-booking-aside" id="booking">
              <form onSubmit={submitAvailability}>
                <div className="booking-aside-heading">
                  <div>
                    <small>شروع قیمت هر شب</small>
                    <strong>{hotel.startingPrice === null ? "تماس با هتل" : priceFormatter.format(hotel.startingPrice)}</strong>
                    {hotel.startingPrice !== null && <span>تومان</span>}
                  </div>
                  <span className="booking-stock"><LuCircleCheckBig /> {numberFormatter.format(hotel.rooms.length)} اتاق موجود</span>
                </div>

                <div className="booking-date-grid">
                  <label><span>ورود</span><PersianDatePicker label="تاریخ ورود" min={today} value={draft.checkIn} onChange={checkIn => {
                    setDraft(current => ({ ...current, checkIn, checkOut: current.checkOut && current.checkOut <= checkIn ? "" : current.checkOut }));
                  }} /></label>
                  <label><span>خروج</span><PersianDatePicker label="تاریخ خروج" min={dayAfter(draft.checkIn)} value={draft.checkOut} onChange={value => updateDraft("checkOut", value)} /></label>
                </div>

                <label className="booking-guests"><span>تعداد مهمان</span><span className="booking-input"><LuUsers /><select value={draft.capacity} onChange={(event) => updateDraft("capacity", Number(event.target.value))}>{Array.from({ length: 8 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{numberFormatter.format(count)} مهمان</option>)}</select><LuChevronLeft /></span></label>

                {validationError && <p className="booking-error"><LuCircleAlert /> {validationError}</p>}
                <button className="check-availability" type="submit" disabled={isFetching}>{isFetching ? <LuRefreshCw /> : <LuSparkles />}{isFetching ? "در حال بررسی اتاق‌ها" : "بررسی موجودی"}</button>
              </form>

              {selectedRoom ? (
                <div className="booking-summary">
                  <div className="selected-room-summary"><span><LuBedDouble /></span><div><small>اتاق انتخابی</small><strong>{selectedRoom.name}</strong></div></div>
                  <div className="price-calculation"><span>{priceFormatter.format(selectedRoom.price)} × {numberFormatter.format(nights)} شب</span><strong>{stayTotal ? priceFormatter.format(stayTotal) : "—"} تومان</strong></div>
                  <Link href={bookingHref}>ادامه و رزرو اتاق <LuArrowLeft /></Link>
                  <p><LuShieldCheck /> هنوز مبلغی از شما دریافت نمی‌شود</p>
                </div>
              ) : (
                <div className="booking-summary empty"><LuInfo /><span>برای ادامه، شرایط جستجو را تغییر دهید.</span></div>
              )}
              <button className="back-to-results" type="button" onClick={goBack}><LuArrowRight /> بازگشت به نتایج جستجو</button>
            </aside>
          </div>
        </div>
      </main>

      {lightboxIndex !== null && (
        <div className="hotel-lightbox" role="dialog" aria-modal="true" aria-label="گالری تصاویر">
          <button className="lightbox-close" type="button" onClick={() => setLightboxIndex(null)} aria-label="بستن گالری"><LuX /></button>
          <button className="lightbox-arrow next" type="button" onClick={() => setLightboxIndex((lightboxIndex + 1) % gallery.length)} aria-label="تصویر بعد"><LuChevronRight /></button>
          <div className="lightbox-image" style={{ backgroundImage: `url(${JSON.stringify(gallery[lightboxIndex])})` }} role="img" aria-label={`تصویر ${numberFormatter.format(lightboxIndex + 1)} از ${hotel.name}`} />
          <button className="lightbox-arrow previous" type="button" onClick={() => setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length)} aria-label="تصویر قبل"><LuChevronLeft /></button>
          <span>{numberFormatter.format(lightboxIndex + 1)} / {numberFormatter.format(gallery.length)}</span>
        </div>
      )}
    </div>
  );
}
