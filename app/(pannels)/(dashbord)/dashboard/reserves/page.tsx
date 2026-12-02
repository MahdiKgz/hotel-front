import ReservationsPanel from "@/features/reservations/ui/ReservationsPanel";
export default async function ReservesManagement({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <ReservationsPanel initialType={params.type === "ticket" ? "ticket" : "hotel"} initialDemo={params.demo === "true"} />;
}
