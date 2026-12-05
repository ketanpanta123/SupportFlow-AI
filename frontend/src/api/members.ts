
import api from "./axios";

export type MemberRole = "admin" | "agent" | "customer";

export interface OrganizationMember {
  id: string;
  user_id: string;
  organization_id: string;
  role: MemberRole;
  created_at: string;
  name: string;
  email: string;
  is_active: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export async function getMembers(orgId: string) {
  const response = await api.get<OrganizationMember[]>(
    `/organizations/${orgId}/members`
  );
  return response.data;
}

export async function getAgents(orgId: string) {
  const response = await api.get<User[]>(
    `/organizations/${orgId}/agents`
  );
  return response.data;
}

export async function addAgent(orgId: string, email: string) {
  const response = await api.post<User>(
    `/organizations/${orgId}/agents`,
    { email }
  );
  return response.data;
}

export async function addCustomer(orgId: string, email: string) {
  const response = await api.post<OrganizationMember>(
    `/organizations/${orgId}/customers`,
    { email }
  );
  return response.data;
}

export async function updateMemberRole(
  orgId: string,
  membershipId: string,
  role: "admin" | "agent"
) {
  const response = await api.patch<OrganizationMember>(
    `/organizations/${orgId}/members/${membershipId}/role`,
    { role }
  );
  return response.data;
}
