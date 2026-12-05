
import api from "./axios";

export type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting_for_customer"
  | "resolved"
  | "closed";

export type TicketPriority = "low" | "medium" | "high" | "critical";

export interface Ticket {
  id: string;
  organization_id: string;
  created_by: string;
  assigned_to: string | null;
  subject: string;
  description: string;
  category: string | null;
  priority: TicketPriority;
  sentiment: string | null;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
}

export interface TicketFilters {
  status?: string;
  priority?: string;
  category?: string;
  assigned_to?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface CreateTicketPayload {
  subject: string;
  description: string;
  priority: TicketPriority;
}

export async function getTickets(
  organizationId: string,
  filters: TicketFilters = {}
) {
  const response = await api.get<Ticket[]>(
    `/organizations/${organizationId}/tickets`,
    { params: filters }
  );

  return response.data;
}

export async function createTicket(
  organizationId: string,
  payload: CreateTicketPayload
) {
  const response = await api.post<Ticket>(
    `/organizations/${organizationId}/tickets`,
    payload
  );

  return response.data;
}
