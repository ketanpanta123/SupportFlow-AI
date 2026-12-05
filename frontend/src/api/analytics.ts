import api from "./axios";

export interface AnalyticsOverview {
  total_tickets: number;
  open_tickets: number;
  in_progress_tickets: number;
  waiting_for_customer_tickets: number;
  resolved_tickets: number;
  closed_tickets: number;
  high_priority_tickets: number;
  resolution_rate: number;
}

export interface Analytics {
  overview: AnalyticsOverview;
  status_distribution:
    | Record<string, number>
    | Array<{
        status?: string;
        label?: string;
        count?: number;
      }>;
}

export async function getAnalytics(organizationId: string) {
  const response = await api.get<Analytics>(
    `/organizations/${organizationId}/analytics`
  );

  return response.data;
}