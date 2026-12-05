
import api from "./axios";
import type { Ticket, TicketStatus, TicketPriority } from "./tickets";

export interface TicketComment {
  id: string;
  ticket_id: string;
  author_id: string;
  message: string;
  is_internal: boolean;
  created_at: string;
}

export interface TicketHistory {
  id: string;
  ticket_id: string;
  actor_id: string | null;
  action: string;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
}

export interface AIAnalysis {
  id: string;
  ticket_id: string;
  model_name: string;
  category: string;
  priority: TicketPriority;
  sentiment: "positive" | "neutral" | "negative";
  summary: string | null;
  suggested_action: string | null;
  draft_reply: string | null;
  is_reviewed: boolean;
  created_at: string;
  status: "pending" | "completed" | "failed";
  error_message: string | null;
  attempt_count: number;
}

const ticketPath = (orgId: string, ticketId: string) =>
  `/organizations/${orgId}/tickets/${ticketId}`;

export async function getTicket(orgId: string, ticketId: string) {
  const response = await api.get<Ticket>(ticketPath(orgId, ticketId));
  return response.data;
}

export async function getComments(orgId: string, ticketId: string) {
  const response = await api.get<TicketComment[]>(
    `${ticketPath(orgId, ticketId)}/comments`
  );
  return response.data;
}

export async function getTicketHistory(orgId: string, ticketId: string) {
  const response = await api.get<TicketHistory[]>(
    `${ticketPath(orgId, ticketId)}/history`
  );
  return response.data;
}

export async function addComment(
  orgId: string,
  ticketId: string,
  message: string
) {
  const response = await api.post<TicketComment>(
    `${ticketPath(orgId, ticketId)}/comment`,
    { message }
  );
  return response.data;
}

export async function addInternalNote(
  orgId: string,
  ticketId: string,
  message: string
) {
  const response = await api.post<TicketComment>(
    `${ticketPath(orgId, ticketId)}/internal-notes`,
    { message }
  );
  return response.data;
}

export async function updateTicketStatus(
  orgId: string,
  ticketId: string,
  status: TicketStatus
) {
  const response = await api.patch<Ticket>(
    `${ticketPath(orgId, ticketId)}/status`,
    { status }
  );
  return response.data;
}

export async function assignTicket(
  orgId: string,
  ticketId: string,
  agentId: string
) {
  const response = await api.patch<Ticket>(
    `${ticketPath(orgId, ticketId)}/assign`,
    { agent_id: agentId }
  );
  return response.data;
}

export async function getAgents(orgId: string) {
  const response = await api.get<Agent[]>(
    `/organizations/${orgId}/agents`
  );
  return response.data;
}

export async function getAIAnalysis(orgId: string, ticketId: string) {
  const response = await api.get<AIAnalysis>(
    `${ticketPath(orgId, ticketId)}/ai-analysis`
  );
  return response.data;
}

export async function retryAIAnalysis(orgId: string, ticketId: string) {
  const response = await api.post<AIAnalysis>(
    `${ticketPath(orgId, ticketId)}/ai-analysis/retry`
  );
  return response.data;
}

export async function reviewAIAnalysis(
  orgId: string,
  ticketId: string,
  draftReply: string
) {
  const response = await api.patch<AIAnalysis>(
    `${ticketPath(orgId, ticketId)}/ai-analysis/review`,
    { draft_reply: draftReply }
  );
  return response.data;
}
