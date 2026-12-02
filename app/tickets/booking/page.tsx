import TicketCheckoutView from "@/features/tickets/ui/TicketCheckoutView";
export const metadata = { title: "تکمیل رزرو بلیت | هُما" };
export default async function TicketCheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const id = Number(params.ticket), seats = Number(params.seats);
  return <TicketCheckoutView key={`${id}-${seats}-${params.demo}`} id={Number.isInteger(id) && id > 0 ? id : 0} seats={Number.isInteger(seats) && seats >= 1 && seats <= 9 ? seats : 1} demo={params.demo === "true"} />;
}
