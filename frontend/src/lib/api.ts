const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export type Role = "customer" | "owner" | "admin";
export type VerificationStatus = "pending" | "verified" | "rejected";

export type VehiclePhotos = {
  ownerSelfie?: string;
  front?: string;
  back?: string;
  interior?: string;
  extra?: string;
};

export type User = {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: Role;
  licenseNumber?: string;
  licenseFrontUrl?: string;
  licenseBackUrl?: string;
  selfieUrl?: string;
  verificationStatus?: VerificationStatus;
};

export type Vehicle = {
  id: number;
  ownerId: number;
  ownerName?: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  color?: string;
  dailyRate: number;
  description?: string;
  imageUrl?: string;
  photos?: VehiclePhotos;
  status: string;
  available?: boolean;
};

export type Booking = {
  id: number;
  vehicleId: number;
  customerName?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  licensePlate?: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: string;
  notes?: string;
};

export type VehicleSearchParams = {
  status?: string;
  search?: string;
  ownerId?: string;
  startDate?: string;
  endDate?: string;
  sort?: "price_asc" | "price_desc" | "newest";
  minPrice?: string;
  maxPrice?: string;
};

async function req<T>(path: string, opts: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { ...opts, headers, cache: "no-store" });
  } catch {
    throw new Error("Cannot connect to API. Run: cd backend && npm run dev");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Error ${res.status}`);
  return data as T;
}

function qs(params?: VehicleSearchParams) {
  if (!params) return "";
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) q.set(k, v);
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const api = {
  register: (body: object) => req<{ token: string; user: User }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: object) => req<{ token: string; user: User }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  me: (token: string) => req<User>("/auth/me", {}, token),
  vehicles: (params?: VehicleSearchParams) => req<Vehicle[]>(`/vehicles${qs(params)}`),
  vehicle: (id: number, params?: { startDate?: string; endDate?: string }) => {
    const q = new URLSearchParams();
    if (params?.startDate) q.set("startDate", params.startDate);
    if (params?.endDate) q.set("endDate", params.endDate);
    const s = q.toString();
    return req<Vehicle>(`/vehicles/${id}${s ? `?${s}` : ""}`);
  },
  addVehicle: (token: string, body: object) => req<Vehicle>("/vehicles", { method: "POST", body: JSON.stringify(body) }, token),
  setVehicleStatus: (token: string, id: number, status: string) =>
    req<Vehicle>(`/vehicles/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }, token),
  bookings: (token: string) => req<Booking[]>("/bookings", {}, token),
  book: (token: string, body: object) => req<Booking>("/bookings", { method: "POST", body: JSON.stringify(body) }, token),
  setBookingStatus: (token: string, id: number, status: string) =>
    req<Booking>(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }, token),
  stats: (token: string) =>
    req<{
      totalUsers: number;
      totalVehicles: number;
      totalBookings: number;
      pendingVehicles: number;
      pendingVerifications: number;
      totalRevenue: number;
    }>("/admin/stats", {}, token),
  users: (token: string) => req<User[]>("/admin/users", {}, token),
  verifyUser: (token: string, id: number, status: VerificationStatus) =>
    req<User>(`/admin/users/${id}/verification`, { method: "PATCH", body: JSON.stringify({ status }) }, token),
  deleteUser: (token: string, id: number) => req<{ ok: boolean }>(`/admin/users/${id}`, { method: "DELETE" }, token),
};
