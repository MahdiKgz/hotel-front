import HotelDetailView from "./HotelDetailView";

interface HotelPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function HotelPage({ params, searchParams }: HotelPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const capacity = Number(firstValue(query.capacity));

  return (
    <HotelDetailView
      slug={decodeURIComponent(slug)}
      initialSearch={{
        checkIn: firstValue(query.checkIn) || "",
        checkOut: firstValue(query.checkOut) || "",
        capacity: Number.isInteger(capacity) && capacity > 0 ? capacity : 1,
      }}
    />
  );
}
