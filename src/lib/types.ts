export type Client = {
  id: string;
  name: string;
  phone: string;
  birthday: string | null;
  loyalty_stamps: number;
  notes: string;
  created_at: string;
};

export type Booking = {
  id: string;
  client_id: string;
  service: string;
  slot_at: string;
  status: "confirmed" | "completed" | "cancelled" | "no_show";
  reminded: boolean;
  created_at: string;
  client_name?: string;
  client_phone?: string;
};

export type Campaign = {
  id: string;
  title: string;
  body: string;
  discount_pct: number;
  occasion: string;
  audience_count: number;
  created_at: string;
};

export type Message = {
  id: string;
  client_id: string | null;
  kind: "birthday" | "reminder" | "offer" | "loyalty";
  title: string;
  body: string;
  status: "queued" | "sent" | "failed";
  scheduled_for: string | null;
  sent_at: string | null;
  created_at: string;
  client_name?: string | null;
};

export const SERVICES = [
  { id: "haircut", label: "قصة شعر", minutes: 30, price: 80 },
  { id: "beard", label: "تشذيب لحية", minutes: 20, price: 40 },
  { id: "full", label: "حلاقة كاملة", minutes: 45, price: 110 },
  { id: "kids", label: "حلاقة أطفال", minutes: 25, price: 60 },
] as const;

export const LOYALTY_GOAL = 10;
