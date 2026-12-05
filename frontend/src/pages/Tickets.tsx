
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Filter,
  Headset,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  SlidersHorizontal,
  Ticket as TicketIcon,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import {
  createTicket,
  getTickets,
  type Ticket,
  type TicketFilters,
  type TicketPriority,
} from "../api/tickets";

import { getMyMembership, type Membership } from "../api/organizations";

const statusStyles: Record<string, string> = {
  open: "bg-cyan-400/10 text-cyan-300 border-cyan-300/20",
  in_progress: "bg-amber-400/10 text-amber-300 border-amber-300/20",
  waiting_for_customer: "bg-violet-400/10 text-violet-300 border-violet-300/20",
  resolved: "bg-[#c5f467]/10 text-[#c5f467] border-[#c5f467]/20",
  closed: "bg-white/[0.06] text-gray-400 border-white/10",
};

const priorityStyles: Record<string, string> = {
  critical: "text-rose-400 bg-rose-400/10",
  high: "text-orange-300 bg-orange-300/10",
  medium: "text-amber-300 bg-amber-300/10",
  low: "text-emerald-300 bg-emerald-300/10",
};

const statusOptions: { label: string; value: string }[] = [
  { label: "All statuses", value: "" },
  { label: "Open", value: "open" },
  { label: "In progress", value: "in_progress" },
  { label: "Waiting for customer", value: "waiting_for_customer" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
];

const priorityOptions: { label: string; value: string }[] = [
  { label: "All priorities", value: "" },
  { label: "Critical", value: "critical" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getInitials(value: string) {
  return value.slice(0, 2).toUpperCase();
}

export default function Tickets() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const organizationId = localStorage.getItem("supportflow_org_id");
  const organizationName =
    localStorage.getItem("supportflow_org_name") || "Your workspace";

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [newPriority, setNewPriority] = useState<TicketPriority>("medium");
  const [membership, setMembership] = useState<Membership | null>(null);
  const isCustomer = membership?.role === "customer";
  useEffect(() => {
  if (!organizationId) {
    navigate("/workspace-setup", { replace: true });
    return;
  }

  getMyMembership(organizationId)
    .then(setMembership)
    .catch(() => {
      toast.error("Unable to verify workspace membership.");
    });
}, [organizationId, navigate]);

  const pageSize = 10;

  const loadTickets = useCallback(async () => {
    if (!organizationId) {
      navigate("/workspace-setup", { replace: true });
      return;
    }

    setLoading(true);

    try {
      const filters: TicketFilters = {
        limit: pageSize,
        offset: page * pageSize,
      };

      if (search.trim()) filters.search = search.trim();
      if (status) filters.status = status;
      if (priority) filters.priority = priority;

      const data = await getTickets(organizationId, filters);
      setTickets(data);
    } catch (error: any) {
      if (error.response?.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }

      toast.error(
        error.response?.data?.detail || "Unable to load tickets."
      );
    } finally {
      setLoading(false);
    }
  }, [organizationId, page, search, status, priority, refreshKey, navigate, logout]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadTickets();
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [loadTickets]);

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    progress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter(
      (t) => t.status === "resolved" || t.status === "closed"
    ).length,
  }), [tickets]);

  const handleCreateTicket = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!organizationId) {
      toast.error("No workspace selected.");
      return;
    }

    if (!subject.trim() || !description.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    setCreating(true);

    try {
      await createTicket(organizationId, {
        subject: subject.trim(),
        description: description.trim(),
        priority: newPriority,
      });

      toast.success("Ticket created successfully.");
      setShowCreate(false);
      setSubject("");
      setDescription("");
      setNewPriority("medium");
      setPage(0);
      setRefreshKey((value) => value + 1);
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not create ticket."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#0b0e12] text-[#edf1ed]">
      <aside className="fixed inset-y-0 left-0 hidden lg:flex w-[250px] flex-col border-r border-white/[0.06] bg-[#0e1317] p-5">
        <div className="flex items-center gap-3 px-2 py-3 mb-9">
          <div className="w-10 h-10 rounded-xl bg-[#c5f467] text-[#10150b] flex items-center justify-center">
            <Headset size={22} />
          </div>
          <span className="display-font text-xl font-bold">
            support<span className="text-[#c5f467]">flow</span>
          </span>
        </div>

        <div className="rounded-xl bg-white/[0.035] border border-white/[0.06] p-3 mb-8">
          <p className="text-[10px] text-[#75817e] uppercase tracking-widest mb-2">
            Workspace
          </p>
          <p className="text-sm font-semibold truncate">{organizationName}</p>
          <p className="text-[11px] text-[#75817e] mt-1">
            {user?.name || "Team member"}
          </p>
        </div>

        <p className="text-[10px] text-[#64716e] uppercase tracking-[0.18em] px-3 mb-3">
          Workspace
        </p>

        <nav className="space-y-1">
          <button
            onClick={() => navigate("/dashboard")}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-[#8d9995] hover:bg-white/[0.04]"
          >
            <LayoutDashboard size={18} /> Overview
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm bg-[#c5f467]/10 text-[#c5f467]">
            <TicketIcon size={18} /> Tickets
            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#c5f467]" />
          </button>

{!isCustomer && (
  <button
    onClick={() => navigate("/customers")}
    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-[#8d9995] hover:bg-white/[0.04]"
  >
    <Users size={18} /> Customers
  </button>
)}

          <button
            onClick={() => navigate("/team")}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-[#8d9995] hover:bg-white/[0.04]"
          >
            <UserRound size={18} /> Team
          </button>
        </nav>

        <div className="mt-auto space-y-2">
          <button
            onClick={() => {
              localStorage.removeItem("supportflow_org_id");
              localStorage.removeItem("supportflow_org_name");
              navigate("/workspace-setup");
            }}
            className="w-full flex items-center gap-3 px-3 py-3 text-sm text-[#8d9995] hover:text-white rounded-xl hover:bg-white/[0.04]"
          >
            <ArrowLeft size={18} /> Switch workspace
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 text-sm text-[#8d9995] hover:text-rose-300 rounded-xl hover:bg-white/[0.04]"
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <main className="lg:ml-[250px] min-h-screen">
        <header className="h-[76px] border-b border-white/[0.06] flex items-center justify-between px-5 md:px-9">
          <div>
            <p className="text-xs text-[#7e8b86]">Workspace / Inbox</p>
            <h1 className="display-font text-lg font-semibold mt-0.5">
              Tickets
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-[#c5f467]/10 text-[#c5f467] items-center justify-center font-bold">
              {getInitials(user?.name || "U")}
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="bg-[#c5f467] text-[#10150b] rounded-xl px-4 py-2.5 font-bold text-sm flex items-center gap-2 hover:bg-[#d4ff83] transition"
            >
              <Plus size={17} /> New ticket
            </button>
          </div>
        </header>

        <div className="max-w-[1500px] mx-auto p-5 md:p-9">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
            <div>
              <div className="flex items-center gap-2 text-[#c5f467] text-xs font-semibold uppercase tracking-[0.16em] mb-3">
                <span className="w-2 h-2 bg-[#c5f467] rounded-full" />
                Support inbox
              </div>
              <h2 className="display-font text-3xl md:text-4xl font-semibold tracking-tight">
  {isCustomer ? "My support requests." : "All tickets."}
</h2>
<p className="text-[#899492] mt-2">
  {isCustomer
    ? "Track your requests and stay updated on their progress."
    : "Track, organize and resolve customer requests."}
</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
            {[
              { label: "Tickets on this page", value: stats.total, icon: TicketIcon, color: "text-cyan-300 bg-cyan-300/10" },
              { label: "Open", value: stats.open, icon: CircleAlert, color: "text-amber-300 bg-amber-300/10" },
              { label: "In progress", value: stats.progress, icon: Clock3, color: "text-violet-300 bg-violet-300/10" },
              { label: "Resolved / closed", value: stats.resolved, icon: Check, color: "text-[#c5f467] bg-[#c5f467]/10" },
            ].map((item) => (
              <div key={item.label} className="glass rounded-2xl p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-[#899492]">{item.label}</p>
                    <p className="display-font text-3xl font-semibold mt-3">
                      {item.value}
                    </p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                    <item.icon size={19} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <section className="glass rounded-2xl overflow-hidden">
            <div className="p-5 md:p-6 border-b border-white/[0.06]">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                  <h3 className="display-font text-xl font-semibold">
                    Ticket inbox
                  </h3>
                  <p className="text-xs text-[#899492] mt-1">
                    Search and filter your support requests
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1 sm:w-[250px]">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71807a]"
                    />
                    <input
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(0);
                      }}
                      placeholder="Search tickets..."
                      className="w-full bg-[#0b1013] border border-white/[0.08] rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#c5f467]/40"
                    />
                  </div>

                  <div className="relative">
                    <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899492] pointer-events-none" />
                    <select
                      value={status}
                      onChange={(event) => {
                        setStatus(event.target.value);
                        setPage(0);
                      }}
                      className="appearance-none w-full sm:w-[190px] bg-[#0b1013] border border-white/[0.08] rounded-xl py-2.5 pl-9 pr-9 text-sm text-[#cbd3ce] outline-none focus:border-[#c5f467]/40"
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#899492] pointer-events-none" />
                  </div>

                  <div className="relative">
                    <SlidersHorizontal size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899492] pointer-events-none" />
                    <select
                      value={priority}
                      onChange={(event) => {
                        setPriority(event.target.value);
                        setPage(0);
                      }}
                      className="appearance-none w-full sm:w-[160px] bg-[#0b1013] border border-white/[0.08] rounded-xl py-2.5 pl-9 pr-9 text-sm text-[#cbd3ce] outline-none focus:border-[#c5f467]/40"
                    >
                      {priorityOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#899492] pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="py-24 text-center">
                <div className="w-9 h-9 border-2 border-[#c5f467] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm text-[#899492] mt-4">Loading tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04] flex items-center justify-center mx-auto mb-4 text-[#899492]">
                  <MessageSquare size={24} />
                </div>
                <h4 className="font-semibold">No tickets found</h4>
                <p className="text-sm text-[#899492] mt-2">
                  Try changing your filters or create a new ticket.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setStatus("");
                    setPriority("");
                    setPage(0);
                  }}
                  className="text-sm text-[#c5f467] mt-4 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[650px]">
                    <thead className="text-[10px] uppercase tracking-[0.14em] text-[#6f7c77] bg-white/[0.015]">
                      <tr>
                        <th className="px-6 py-4 font-medium">Ticket</th>
                        <th className="px-6 py-4 font-medium">Category</th>
                        <th className="px-6 py-4 font-medium">Priority</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium">Created</th>
                        {!isCustomer && (
  <th className="px-6 py-4 font-medium">Assigned</th>
)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {tickets.map((ticket) => (
                        <tr
  key={ticket.id}
  onClick={() =>
    navigate(
      isCustomer
        ? `/my-tickets/${ticket.id}`
        : `/tickets/${ticket.id}`
    )
  }
  className="cursor-pointer hover:bg-white/[0.025] transition"
>
                          <td className="px-6 py-4 max-w-[330px]">
                            <p className="font-medium text-sm truncate">
                              {ticket.subject}
                            </p>
                            <p className="text-[11px] text-[#71807a] mt-1">
                              #{ticket.id.slice(0, 8)}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-sm text-[#a1aca6] capitalize">
                            {ticket.category || "Uncategorized"}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-[11px] font-semibold capitalize px-2.5 py-1.5 rounded-lg ${priorityStyles[ticket.priority] || ""}`}>
                              {ticket.priority}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-xs capitalize border rounded-full px-3 py-1.5 ${statusStyles[ticket.status] || ""}`}>
                              {formatLabel(ticket.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-[#899492] whitespace-nowrap">
                            {formatDate(ticket.created_at)}
                          </td>
                          {!isCustomer && (
  <td className="px-6 py-4 text-xs text-[#899492]">
    {ticket.assigned_to
      ? `Agent ${ticket.assigned_to.slice(0, 8)}`
      : "Unassigned"}
  </td>
)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between p-5 border-t border-white/[0.06]">
                  <p className="text-xs text-[#899492]">
                    Showing {tickets.length} ticket{tickets.length === 1 ? "" : "s"}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      disabled={page === 0}
                      onClick={() => setPage((value) => Math.max(0, value - 1))}
                      className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center disabled:opacity-30 hover:bg-white/[0.05]"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <span className="text-xs text-[#899492] px-2">
                      Page {page + 1}
                    </span>
                    <button
                      disabled={tickets.length < pageSize}
                      onClick={() => setPage((value) => value + 1)}
                      className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center disabled:opacity-30 hover:bg-white/[0.05]"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[540px] bg-[#11191c] border border-white/10 rounded-2xl shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/[0.07]">
              <div>
                <p className="text-xs text-[#c5f467] uppercase tracking-widest font-semibold">
                  New request
                </p>
                <h3 className="display-font text-xl font-semibold mt-1">
                  Create a ticket
                </h3>
              </div>
              <button
                onClick={() => setShowCreate(false)}
                className="w-9 h-9 rounded-lg hover:bg-white/[0.06] flex items-center justify-center text-[#899492]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="p-6 space-y-5">
              <div>
                <label className="text-sm text-[#cbd3ce] block mb-2">
                  Subject
                </label>
                <input
                  required
                  maxLength={255}
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Briefly describe the issue"
                  className="w-full bg-[#0b1013] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#c5f467]/50"
                />
              </div>

              <div>
                <label className="text-sm text-[#cbd3ce] block mb-2">
                  Description
                </label>
                <textarea
                  required
                  rows={5}
                  maxLength={10000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Provide details about the issue..."
                  className="w-full resize-none bg-[#0b1013] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#c5f467]/50"
                />
              </div>

              <div>
                <label className="text-sm text-[#cbd3ce] block mb-2">
                  Priority
                </label>
                <select
                  value={newPriority}
                  onChange={(event) =>
                    setNewPriority(event.target.value as TicketPriority)
                  }
                  className="w-full bg-[#0b1013] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#c5f467]/50"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-3 rounded-xl text-sm text-[#a4aea8] hover:bg-white/[0.05]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-3 rounded-xl bg-[#c5f467] text-[#10150b] text-sm font-bold hover:bg-[#d4ff83] disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
