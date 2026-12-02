import { Dispatch, SetStateAction } from "react";

export interface AddHotelModalProps {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export interface Hotel {
  id: number;
  manager?: { fullName: string };
  name: string;
  slug: string;
  country: number;
  city: number;
  address: string;
  postalCode: string;
  stars: "1" | "2" | "3" | "4" | "5";
  metroAccess: "YES" | "NO";
  description: string;
  manager_id: number;
}

export interface Reserve {
  id: number;
  roomId: number;
  status: "RESERVED" | "CANCELLED";
  startDate: string;
  endDate: string;
  user: {
    id: number;
    fullName: string;
    phone: string;
    avatar: string | null;
  };
  room: {
    id: number;
    name: string;
    slug: string;
  };
  hotel: {
    id: number;
    name: string;
    slug: string;
    cover: string | null;
  };
  note: string;
}


