import { BACKEND_URL, getStoredToken } from "./auth";

export type OrderStatus = "pendente" | "em_andamento" | "concluida" | "cancelada";

export type Order = {
  id: string;
  tracking_code: string;
  name: string;
  phone: string;
  location: string;
  category: string;
  priority: string;
  description: string;
  status: OrderStatus;
  technician?: string | null;
  comments: { text: string; author: string; created_at: string }[];
  photos: string[];
  created_at: string;
  updated_at: string;
};

export type Stats = {
  total: number;
  pendente: number;
  em_andamento: number;
  concluida: number;
  cancelada: number;
};

async function authHeaders(): Promise<Record<string, string>> {
  const token = await getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const Categories = [
  "Eletrica",
  "Hidraulica",
  "Ar Condicionado",
  "Pintura",
  "Alvenaria",
  "Marcenaria",
  "Limpeza",
  "Jardinagem",
  "TI / Informatica",
  "Outros",
] as const;

export const Priorities = ["Baixa", "Media", "Alta", "Urgente"] as const;

export const StatusLabels: Record<OrderStatus, string> = {
  pendente: "Pendente",
  em_andamento: "Em Andamento",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export const StatusColors: Record<OrderStatus, string> = {
  pendente: "#D99C5B",
  em_andamento: "#4F46E5",
  concluida: "#233D30",
  cancelada: "#BA3F3F",
};

export const PriorityColors: Record<string, string> = {
  Baixa: "#5C635F",
  Media: "#D99C5B",
  Alta: "#CC7A5F",
  Urgente: "#BA3F3F",
};

export async function createOrder(payload: {
  name: string;
  phone: string;
  location: string;
  category: string;
  priority: string;
  description: string;
  photos?: string[];
}): Promise<Order> {
  const res = await fetch(`${BACKEND_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Erro ao criar ordem (${res.status})`);
  return res.json();
}

export async function listOrders(status?: OrderStatus): Promise<Order[]> {
  const headers = await authHeaders();
  const url = status ? `${BACKEND_URL}/api/orders?status=${status}` : `${BACKEND_URL}/api/orders`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Erro ao listar ordens (${res.status})`);
  return res.json();
}

export async function getOrder(id: string): Promise<Order> {
  const headers = await authHeaders();
  const res = await fetch(`${BACKEND_URL}/api/orders/${id}`, { headers });
  if (!res.ok) throw new Error(`Erro ao buscar ordem (${res.status})`);
  return res.json();
}

export async function updateOrder(
  id: string,
  payload: { status?: OrderStatus; technician?: string; comment?: string }
): Promise<Order> {
  const headers = await authHeaders();
  const res = await fetch(`${BACKEND_URL}/api/orders/${id}`, {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Erro ao atualizar (${res.status})`);
  return res.json();
}

export async function getStats(): Promise<Stats> {
  const headers = await authHeaders();
  const res = await fetch(`${BACKEND_URL}/api/dashboard/stats`, { headers });
  if (!res.ok) throw new Error(`Erro ao buscar stats (${res.status})`);
  return res.json();
}

export async function trackOrder(code: string): Promise<Order> {
  const res = await fetch(`${BACKEND_URL}/api/orders/track/${encodeURIComponent(code)}`);
  if (!res.ok) throw new Error("Codigo nao encontrado");
  return res.json();
}
