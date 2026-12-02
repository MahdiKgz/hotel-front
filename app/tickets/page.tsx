import TicketsView from "@/features/tickets/ui/TicketsView";
import type { TicketKind } from "@/entities/Ticket/types/ticket.types";
export const metadata = { title: "جستجو و رزرو بلیت | هُما" };
export default async function TicketsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const single = (key: string) => typeof params[key] === "string" ? params[key] as string : "";
  const kind = ["flight", "train", "bus"].includes(single("kind")) ? single("kind") as TicketKind : "flight";
  const seats = Number(single("seats"));
  return <TicketsView initial={{ kind, origin: single("origin"), destination: single("destination"), date: single("date"), seats: Number.isInteger(seats) && seats >= 1 && seats <= 9 ? seats : 1, demo: single("demo") === "true" }} />;
}
