
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Headset,
  Ticket,
  Plus,
  Clock3,
  CheckCircle2,
  LogOut,
  ArrowRight,
  MessageSquare,
  RefreshCw,
  CircleAlert,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import { getTickets, type Ticket as SupportTicket } from "../api/tickets";

const statusStyles: Record<string, string> = {
  open: "bg-cyan-400/10 text-cyan-300 border-cyan-300/20",
  in_progress: "bg-amber-400/10 text-amber-300 border-amber-300/20",
  waiting_for_customer: "bg-violet-400/10 text-violet-300 border-violet-300/20",
  resolved: "bg-[#c5f467]/10 text-[#c5f467] border-[#c5f467]/20",
  closed: "bg-white/[0.06] text-gray-400 border-white/10",
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function CustomerDashboard({
  organizationId,
  organizationName,
}: {
  organizationId: string;
  organizationName: string;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTickets = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await getTickets(organizationId, { limit: 100 });
      setTickets(data);
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Unable to load your tickets."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadTickets();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizationId]);

  const openCount = tickets.filter(
    (ticket) =>
      ticket.status === "open" ||
      ticket.status === "in_progress" ||
      ticket.status === "waiting_for_customer"
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) =>
      ticket.status === "resolved" || ticket.status === "closed"
  ).length;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const openTicket = (ticketId: string) => {
    navigate(`/my-tickets/${ticketId}`);
  };

  return (
    <div className="min-h-screen bg-[#0b0e12] text-[#edf1ed]">
      {/* Header */}
      <header className="sticky top-0 z-30 h-[76px] border-b border-white/[0.06] bg-[#0e1317]/95 backdrop-blur-xl flex items-center justify-between px-5 md:px-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#c5f467] text-[#10150b] flex items-center justify-center">
            <Headset size={22} />
          </div>

          <span className="display-font text-xl font-bold">
            support<span className="text-[#c5f467]">flow</span>
          </span>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-[#899492]">Customer</p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-[#c5f467]/10 text-[#c5f467] flex items-center justify-center font-bold">
            {user?.name?.slice(0, 1).toUpperCase() || "U"}
          </div>

          <button
            onClick={handleLogout}
            title="Sign out"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#899492] hover:text-rose-300 hover:bg-white/[0.04] transition"
          >
            <LogOut size={19} />
          </button>
        </div>
      </header>

      <main className="max-w-[1250px] mx-auto px-5 md:px-10 py-8 md:py-10">
        {/* Welcome */}
        <div className="mb-9">
          <p className="text-xs text-[#c5f467] uppercase tracking-[0.16em] font-semibold mb-3">
            {organizationName}
          </p>

          <h1 className="display-font text-3xl md:text-4xl font-semibold">
            Hello, {user?.name?.split(" ")[0] || "there"}.
          </h1>

          <p className="text-[#899492] mt-2">
            Welcome to your support center. How can we help you today?
          </p>
        </div>

        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-[#c5f467] text-[#10150b] p-7 md:p-10 mb-8">
          <div className="relative z-10 max-w-xl">
            <p className="text-xs uppercase tracking-[0.18em] font-bold opacity-60">
              We're here to help
            </p>

            <h2 className="display-font text-3xl md:text-4xl font-bold mt-3">
              Need a hand?
            </h2>

            <p className="mt-3 text-sm md:text-base opacity-70 max-w-md">
              Submit a support request and our team will get back to you.
              Track every update from your personal support center.
            </p>

            <button
              onClick={() => navigate("/tickets")}
              className="mt-7 bg-[#10150b] text-white rounded-xl px-5 py-3 text-sm font-semibold flex items-center gap-2 hover:bg-[#26301b] transition"
            >
              <Plus size={18} />
              Create a support ticket
            </button>
          </div>

          <Headset
            size={190}
            className="absolute -right-5 -bottom-10 opacity-[0.09] rotate-[-12deg]"
          />
        </section>

        {/* Statistics */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#899492]">Total requests</p>
              <Ticket className="text-cyan-300" size={20} />
            </div>

            <p className="display-font text-3xl font-semibold mt-4">
              {loading ? "—" : tickets.length}
            </p>

            <p className="text-xs text-[#71807a] mt-2">
              All your submitted tickets
            </p>
          </div>

          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#899492]">Active requests</p>
              <Clock3 className="text-amber-300" size={20} />
            </div>

            <p className="display-font text-3xl font-semibold mt-4">
              {loading ? "—" : openCount}
            </p>

            <p className="text-xs text-[#71807a] mt-2">
              Awaiting or receiving attention
            </p>
          </div>

          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#899492]">Resolved</p>
              <CheckCircle2 className="text-[#c5f467]" size={20} />
            </div>

            <p className="display-font text-3xl font-semibold mt-4">
              {loading ? "—" : resolvedCount}
            </p>

            <p className="text-xs text-[#71807a] mt-2">
              Successfully completed requests
            </p>
          </div>
        </div>

        {/* Tickets */}
        <section className="glass rounded-2xl overflow-hidden">
          <div className="p-5 md:p-6 border-b border-white/[0.06] flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[#899492]">Your support activity</p>

              <h2 className="display-font text-xl font-semibold mt-1">
                My tickets
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => void loadTickets(true)}
                disabled={loading || refreshing}
                title="Refresh tickets"
                className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-[#899492] hover:text-[#c5f467] transition disabled:opacity-40"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin" : ""}
                />
              </button>

              <button
                onClick={() => navigate("/tickets")}
                className="text-sm text-[#c5f467] flex items-center gap-2 hover:gap-3 transition-all"
              >
                View all <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="w-9 h-9 border-2 border-[#c5f467] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-[#899492] mt-4">
                Loading your tickets...
              </p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="py-16 text-center px-5">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.04] flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={27} className="text-[#899492]" />
              </div>

              <h3 className="font-semibold">No support requests yet</h3>

              <p className="text-sm text-[#899492] mt-2 max-w-sm mx-auto">
                Whenever you need help, create a support ticket and our team
                will take care of it.
              </p>

              <button
                onClick={() => navigate("/tickets")}
                className="mt-6 bg-[#c5f467] text-[#10150b] rounded-xl px-5 py-3 text-sm font-bold hover:bg-[#d4ff83] transition"
              >
                <Plus size={16} className="inline mr-2" />
                Create your first ticket
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {tickets.slice(0, 8).map((ticket) => (
                <button
                  key={ticket.id}
                  onClick={() => openTicket(ticket.id)}
                  className="w-full text-left p-5 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.035] transition group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-white/[0.04] flex items-center justify-center text-[#899492] group-hover:text-[#c5f467] transition">
                      <Ticket size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate group-hover:text-[#c5f467] transition">
                        {ticket.subject}
                      </p>

                      <p className="text-xs text-[#71807a] mt-2">
                        Ticket #{ticket.id.slice(0, 8)} ·{" "}
                        {formatDate(ticket.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pl-[52px] sm:pl-0">
                    <span
                      className={`text-xs capitalize border rounded-full px-3 py-1.5 whitespace-nowrap ${
                        statusStyles[ticket.status] || ""
                      }`}
                    >
                      {formatStatus(ticket.status)}
                    </span>

                    <ArrowRight
                      size={17}
                      className="text-[#71807a] group-hover:text-[#c5f467] group-hover:translate-x-1 transition"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Help section */}
        <section className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-300/10 text-cyan-300 flex items-center justify-center">
              <CircleAlert size={19} />
            </div>

            <div>
              <p className="text-sm font-semibold">Need more assistance?</p>
              <p className="text-xs text-[#899492] mt-1">
                Our support team is ready to help.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/tickets")}
            className="text-sm font-semibold text-[#c5f467] hover:text-[#d4ff83] flex items-center gap-2"
          >
            Contact support <ArrowRight size={16} />
          </button>
        </section>

        <footer className="text-xs text-[#596762] py-8 flex flex-col sm:flex-row justify-between gap-2">
          <span>SupportFlow AI · We're here when you need us.</span>
          <span>Customer portal · {organizationName}</span>
        </footer>
      </main>
    </div>
  );
}
