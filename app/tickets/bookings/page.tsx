import TicketBookingsView from "@/features/tickets/ui/TicketBookingsView";
export const metadata = { title: "رزروهای بلیت من | هُما" };
export default async function TicketBookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <TicketBookingsView initialDemo={params.demo === "true"} />;
}
