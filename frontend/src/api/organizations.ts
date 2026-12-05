
import api from "./axios";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface PublicOrganization {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
}

export interface OrganizationDetails extends PublicOrganization {
  created_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  organization_id: string;
  role: "admin" | "agent" | "customer";
  created_at: string;
}

export async function createOrganization(name: string, slug: string) {
  const response = await api.post<Organization>("/organizations", {
    name,
    slug,
  });
  return response.data;
}

export async function getMyMembership(organizationId: string) {
  const response = await api.get<Membership>(
    `/organizations/${organizationId}/membership/me`
  );
  return response.data;
}

// Get publicly discoverable organizations
export async function getPublicOrganizations(search?: string) {
  const response = await api.get<PublicOrganization[]>(
    "/organizations/public",
    {
      params: search ? { search } : {},
    }
  );
  return response.data;
}

// Get an organization's public support portal
export async function getPublicOrganization(slug: string) {
  const response = await api.get<OrganizationDetails>(
    `/organizations/public/${slug}`
  );
  return response.data;
}

// Join an organization as a customer
export async function joinOrganization(organizationId: string) {
  const response = await api.post<Membership>(
    `/organizations/${organizationId}/join`
  );
  return response.data;
}

export interface MyWorkspace {
  organization_id: string;
  organization_name: string;
  organization_slug: string;
  role: "admin" | "agent" | "customer";
}

export async function getMyWorkspaces() {
  const response = await api.get<MyWorkspace[]>("/organizations/mine");
  return response.data;
}