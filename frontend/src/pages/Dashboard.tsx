import { useEffect, useState, type ElementType } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Headset,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  UserRound,
  Menu,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import CustomerDashboard from "./CustomerDashboard";

import { useAuth } from "../context/AuthContext";
import { getMyMembership, type Membership } from "../api/organizations";
import { getTickets, type Ticket as SupportTicket } from "../api/tickets";
import { getAnalytics, type Analytics } from "../api/analytics";

const COLORS = ["#c5f467", "#62d9d0", "#f5b85c", "#a78bfa", "#66727b"];

const statusStyles: Record<string, string> = {
  open: "bg-cyan-400/10 text-cyan-300 border-cyan-300/20",
  in_progress: "bg-amber-400/10 text-amber-300 border-amber-300/20",
  waiting_for_customer: "bg-violet-400/10 text-violet-300 border-violet-300/20",
  resolved: "bg-[#c5f467]/10 text-[#c5f467] border-[#c5f467]/20",
  closed: "bg-white/[0.06] text-gray-400 border-white/10",
};

const priorityStyles: Record<string, string> = {
  critical: "text-rose-400",
  high: "text-orange-300",
  medium: "text-amber-300",
  low: "text-emerald-300",
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  detail,
}: {
  label: string;
  value: number | string;
  icon: ElementType;
  accent: string;
  detail: string;
}) {
  return (
    <div className="glass rounded-2xl p-5 hover:border-white/[0.14] transition group">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-[#899492]">{label}</p>
          <p className="display-font text-3xl font-semibold mt-3">{value}</p>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accent}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="text-xs text-[#77827f] mt-5">{detail}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [membership, setMembership] = useState<Membership | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  const organizationId = localStorage.getItem("supportflow_org_id");
  const organizationName =
    localStorage.getItem("supportflow_org_name") || "Your workspace";

  useEffect(() => {
    if (!organizationId) {
      navigate("/workspace-setup", { replace: true });
      return;
    }

    let active = true;

    async function loadDashboard() {
      setLoading(true);

      try {
        const member = await getMyMembership(organizationId!);
        if (!active) return;
        setMembership(member);

        const ticketData = await getTickets(organizationId!, { limit: 8 });
        if (!active) return;
        setTickets(ticketData);

        if (member.role === "admin") {
          try {
            const analyticsData = await getAnalytics(organizationId!);
            if (active) setAnalytics(analyticsData);
          } catch {
            if (active) {
              toast.error("Analytics could not be loaded.");
            }
          }
        }
      } catch (error: any) {
        if (!active) return;

        if (error.response?.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }

        if (error.response?.status === 403 || error.response?.status === 404) {
          localStorage.removeItem("supportflow_org_id");
          localStorage.removeItem("supportflow_org_name");
          navigate("/workspace-setup", { replace: true });
          toast.error("You don't have access to that workspace.");
          return;
        }

        toast.error(
          error.response?.data?.detail || "Unable to load workspace data."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, [organizationId, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const openTickets = analytics?.overview.open_tickets ??
    tickets.filter((ticket) => ticket.status === "open").length;

  const inProgress = analytics?.overview.in_progress_tickets ??
    tickets.filter((ticket) => ticket.status === "in_progress").length;

  const resolved = analytics?.overview.resolved_tickets ??
    tickets.filter((ticket) => ticket.status === "resolved" || ticket.status === "closed").length;

  const total = analytics?.overview.total_tickets ?? tickets.length;


const fallbackStatusData = [
  { label: "Open", count: tickets.filter((t) => t.status === "open").length },
  { label: "In progress", count: tickets.filter((t) => t.status === "in_progress").length },
  { label: "Waiting", count: tickets.filter((t) => t.status === "waiting_for_customer").length },
  { label: "Resolved", count: tickets.filter((t) => t.status === "resolved").length },
  { label: "Closed", count: tickets.filter((t) => t.status === "closed").length },
];

const statusData = (() => {
  const distribution = analytics?.status_distribution;

  if (!distribution) return fallbackStatusData;

  if (Array.isArray(distribution)) {
    return distribution.map((item) => ({
      label: formatStatus(item.label || item.status || "Unknown"),
      count: Number(item.count ?? 0),
    }));
  }

  return Object.entries(distribution).map(([status, count]) => ({
    label: formatStatus(status),
    count: Number(count ?? 0),
  }));
})();


  const navItems = [
  { label: "Overview", icon: LayoutDashboard, active: true, path: "/dashboard" },
  { label: "Tickets", icon: Ticket, path: "/tickets" },
  { label: "Customers", path: "/customers", icon: Users },
  { label: "Team", path: "/team", icon: UserRound },
];

  const sidebar = (
    <div className="h-full flex flex-col p-5">
      <div className="flex items-center gap-3 px-2 py-3 mb-9">
        <div className="w-10 h-10 rounded-xl bg-[#c5f467] text-[#10150b] flex items-center justify-center">
          <Headset size={22} />
        </div>
        <span className="display-font text-xl font-bold tracking-tight">
          support<span className="text-[#c5f467]">flow</span>
        </span>
        <button
          onClick={() => {
  setMobileMenu(false);
}}
          className="ml-auto lg:hidden text-gray-400"
        >
          <X size={20} />
        </button>
      </div>

      <div className="rounded-xl bg-white/[0.035] border border-white/[0.06] p-3 mb-8">
        <p className="text-[10px] text-[#75817e] uppercase tracking-[0.16em] mb-2">
          Workspace
        </p>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-300/10 text-cyan-300 flex items-center justify-center text-xs font-bold">
            {organizationName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{organizationName}</p>
            <p className="text-[11px] text-[#75817e] capitalize">
              {membership?.role || "Loading role"}
            </p>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-[#64716e] uppercase tracking-[0.18em] px-3 mb-3">
        Workspace
      </p>

      <nav className="space-y-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => {
      setMobileMenu(false);
      navigate(item.path);
    }}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition ${
              item.active
                ? "bg-[#c5f467]/[0.10] text-[#c5f467]"
                : "text-[#8d9995] hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            <item.icon size={18} />
            {item.label}
            {item.active && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#c5f467]" />
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="rounded-xl border border-[#c5f467]/10 bg-[#c5f467]/[0.04] p-4 mb-5">
          <Sparkles size={18} className="text-[#c5f467] mb-3" />
          <p className="text-sm font-semibold">AI is on your side.</p>
          <p className="text-xs text-[#84908b] leading-5 mt-1">
            Every ticket gets smarter with AI-assisted insights.
          </p>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("supportflow_org_id");
            localStorage.removeItem("supportflow_org_name");
            navigate("/workspace-setup");
          }}
          className="w-full flex items-center gap-3 px-3 py-3 text-sm text-[#8d9995] hover:text-white rounded-xl hover:bg-white/[0.04]"
        >
          <Settings size={18} />
          Switch workspace
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-3 text-sm text-[#8d9995] hover:text-rose-300 rounded-xl hover:bg-white/[0.04]"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0e12] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#c5f467] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#899492] mt-4">Preparing your workspace...</p>
        </div>
      </div>
    );
  }

  if (membership?.role === "customer") {
  return (
    <CustomerDashboard
      organizationId={organizationId!}
      organizationName={organizationName}
    />
  );
}

  return (
    <div className="min-h-screen bg-[#0b0e12] text-[#edf1ed] flex">
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-white/[0.06] bg-[#0e1317]">
        {sidebar}
      </aside>

      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMobileMenu(false)}
            className="absolute inset-0 bg-black/70"
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-[#0e1317] border-r border-white/10">
            {sidebar}
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1">
        <header className="h-[76px] border-b border-white/[0.06] flex items-center justify-between px-5 md:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="lg:hidden text-gray-400"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="text-xs text-[#7e8b86]">Workspace / Overview</p>
              <h1 className="display-font text-lg font-semibold mt-0.5">
                Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white/[0.035] border border-white/[0.07] rounded-xl px-3 py-2 text-sm text-[#8d9995]">
              <Search size={15} />
              <span>Search tickets</span>
              <span className="text-[10px] border border-white/10 rounded px-1.5 py-0.5 ml-3">
                /
              </span>
            </div>
            <button className="w-10 h-10 rounded-xl border border-white/[0.07] flex items-center justify-center text-[#899492] hover:text-white">
              <Bell size={18} />
            </button>
            <div className="w-10 h-10 rounded-xl bg-[#c5f467]/10 text-[#c5f467] flex items-center justify-center font-bold text-sm">
              {user?.name?.slice(0, 1).toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <div className="p-5 md:p-9 max-w-[1500px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
            <div>
              <div className="flex items-center gap-2 text-[#c5f467] text-xs font-semibold uppercase tracking-[0.16em] mb-3">
                <span className="w-2 h-2 bg-[#c5f467] rounded-full animate-pulse" />
                Workspace is active
              </div>
              <h2 className="display-font text-3xl md:text-4xl font-semibold tracking-tight">
                Good to see you, {user?.name?.split(" ")[0] || "there"}.
              </h2>
              <p className="text-[#899492] mt-2">
                Here's what's happening with your customer support today.
              </p>
            </div>

            <button
onClick={() => navigate("/tickets")}              className="bg-[#c5f467] text-[#10150b] rounded-xl px-5 py-3 font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#d4ff83] transition"
            >
              <Plus size={18} />
              Create ticket
            </button>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
            <StatCard
              label="Total tickets"
              value={total}
              icon={Ticket}
              accent="bg-cyan-300/10 text-cyan-300"
              detail="Tickets in this workspace"
            />
            <StatCard
              label="Open tickets"
              value={openTickets}
              icon={CircleAlert}
              accent="bg-amber-300/10 text-amber-300"
              detail="Awaiting team attention"
            />
            <StatCard
              label="In progress"
              value={inProgress}
              icon={Clock3}
              accent="bg-violet-300/10 text-violet-300"
              detail="Currently being handled"
            />
            <StatCard
              label="Resolved tickets"
              value={resolved}
              icon={CheckCircle2}
              accent="bg-[#c5f467]/10 text-[#c5f467]"
              detail={
                analytics
                  ? `${analytics.overview.resolution_rate.toFixed(1)}% resolution rate`
                  : "Resolved or closed"
              }
            />
          </div>

          <div className="grid xl:grid-cols-[1.5fr_1fr] gap-5 mb-7">
            <section className="glass rounded-2xl p-5 md:p-6">
              <div className="flex justify-between items-start mb-7">
                <div>
                  <p className="text-sm text-[#899492]">Ticket activity</p>
                  <h3 className="display-font text-xl font-semibold mt-1">
                    Status distribution
                  </h3>
                </div>
                <span className="text-xs text-[#899492] border border-white/[0.08] rounded-lg px-3 py-2">
                  All tickets
                </span>
              </div>

              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} barSize={32}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.06)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#82908a", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#82908a", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#151d20",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 12,
                        color: "#fff",
                      }}
                    />
                    <Bar dataKey="count" radius={[7, 7, 0, 0]}>
                      {statusData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="glass rounded-2xl p-5 md:p-6">
              <p className="text-sm text-[#899492]">Ticket breakdown</p>
              <h3 className="display-font text-xl font-semibold mt-1">
                Where things stand
              </h3>

              <div className="h-[220px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData.filter((item) => item.count > 0)}
                      dataKey="count"
                      nameKey="label"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {statusData
                        .filter((item) => item.count > 0)
                        .map((_, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#151d20",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="display-font text-3xl font-bold">{total}</span>
                  <span className="text-[10px] text-[#899492] uppercase tracking-wider">
                    Total
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {statusData.map((item, index) => (
                  <div key={item.label} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2 text-[#a5afaa]">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: COLORS[index % COLORS.length] }}
                      />
                      {item.label}
                    </div>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="glass rounded-2xl overflow-hidden">
            <div className="p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06]">
              <div>
                <p className="text-sm text-[#899492]">Inbox</p>
                <h3 className="display-font text-xl font-semibold mt-1">
                  Recent tickets
                </h3>
              </div>
              <button
                onClick={() => navigate("/tickets")}
                className="text-sm text-[#c5f467] flex items-center gap-2 hover:gap-3 transition-all"
              >
                View all tickets <ArrowRight size={16} />
              </button>
            </div>

            {tickets.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04] flex items-center justify-center mx-auto mb-4 text-[#899492]">
                  <MessageSquare size={24} />
                </div>
                <h4 className="font-semibold">No tickets yet</h4>
                <p className="text-sm text-[#899492] mt-2">
                  New customer requests will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                  <thead className="text-[10px] uppercase tracking-[0.14em] text-[#6f7c77] bg-white/[0.015]">
                    <tr>
                      <th className="px-6 py-4 font-medium">Ticket</th>
                      <th className="px-6 py-4 font-medium">Category</th>
                      <th className="px-6 py-4 font-medium">Priority</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {tickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        className="hover:bg-white/[0.025] transition"
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-sm max-w-[300px] truncate">
                            {ticket.subject}
                          </div>
                          <div className="text-[11px] text-[#71807a] mt-1">
                            #{ticket.id.slice(0, 8)}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#a1aca6] capitalize">
                          {ticket.category || "Uncategorized"}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-semibold capitalize ${priorityStyles[ticket.priority] || "text-gray-400"}`}>
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs capitalize border rounded-full px-3 py-1.5 ${statusStyles[ticket.status] || ""}`}>
                            {formatStatus(ticket.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#899492]">
                          {formatDate(ticket.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="flex flex-col sm:flex-row justify-between gap-2 text-xs text-[#596762] py-7">
            <span>SupportFlow AI · Customer support, reimagined.</span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-[#c5f467]" />
              Workspace secured
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}
