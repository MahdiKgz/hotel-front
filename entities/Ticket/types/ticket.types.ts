export type TicketKind = "flight" | "train" | "bus";
export interface Ticket {
  id: number; code: string; kind: TicketKind; origin: string; destination: string;
  operator: string; departureAt: string; arrivalAt: string; price: number;
  capacity: number; availableSeats: number; isDemo: boolean; status: "ACTIVE" | "CANCELLED";
}
export interface TicketSearch {
  kind: TicketKind; origin?: string; destination?: string; date?: string; seats: number; demo: boolean;
}
export interface TicketBooking {
  id: number; reference: string; ticketId: number; seats: number; passengerName: string;
  contactPhone: string; totalPrice: number | string; unitPrice: number;
  status: "RESERVED" | "CANCELLED"; isDemo: boolean; ticket?: Ticket;
  passengers?: { fullName: string; position: number }[];
  userId?: number; user?: { id: number; fullName: string; phone: string };
}
export interface CreateTicketBooking {
  ticketId: number; seats: number; passengerName: string; contactPhone: string; requestId: string; demo: boolean;
  expectedUnitPrice?: number;
  passengers?: { fullName: string }[];
}
