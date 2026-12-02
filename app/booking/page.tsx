import BookingView from "./BookingView";

interface BookingPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const query = await searchParams;
  const roomId = Number(firstValue(query.room));
  const capacity = Number(firstValue(query.capacity));

  return (
    <BookingView
      hotelSlug={firstValue(query.hotel) || ""}
      roomId={Number.isInteger(roomId) && roomId > 0 ? roomId : 0}
      initialStay={{
        checkIn: firstValue(query.checkIn) || "",
        checkOut: firstValue(query.checkOut) || "",
        capacity: Number.isInteger(capacity) && capacity > 0 ? capacity : 1,
      }}
    />
  );
}
