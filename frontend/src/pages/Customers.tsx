
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  UserPlus,
  Users,
  Mail,
  X,
  RefreshCw,
  UserRound,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import {
  getMembers,
  addCustomer,
  type OrganizationMember,
} from "../api/members";
import { getMyMembership } from "../api/organizations";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function dateLabel(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Customers() {
  const navigate = useNavigate();
  const orgId = localStorage.getItem("supportflow_org_id") || "";

  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [currentRole, setCurrentRole] = useState<string | null>(null);

  useEffect(() => {
    if (!orgId) return;

    getMyMembership(orgId)
      .then((membership) => {
        setCurrentRole(membership.role);

        if (membership.role === "customer") {
          navigate("/dashboard", { replace: true });
        }
      })
      .catch(() => {
        setCurrentRole(null);
        toast.error("Could not verify your workspace role");
      });
  }, [orgId, navigate]);

  const isAdmin = currentRole === "admin";

  const loadCustomers = useCallback(async () => {
    if (!orgId) {
      setLoading(false);
      toast.error("Workspace not found");
      return;
    }

    setLoading(true);
    try {
      const result = await getMembers(orgId);
      setMembers(result.filter((member) => member.role === "customer"));
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not load customers"
      );
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    if (currentRole === "admin" || currentRole === "agent") {
      loadCustomers();
    }
  }, [loadCustomers, currentRole]);

  const filteredCustomers = useMemo(
    () =>
      members.filter(
        (customer) =>
          customer.name.toLowerCase().includes(search.toLowerCase()) ||
          customer.email.toLowerCase().includes(search.toLowerCase())
      ),
    [members, search]
  );

  async function handleAddCustomer(event: React.FormEvent) {
    event.preventDefault();

    if (!isAdmin) {
      toast.error("Only administrators can add customers");
      return;
    }

    if (!email.trim()) return;

    setAdding(true);
    try {
      await addCustomer(orgId, email.trim());
      toast.success("Customer added successfully");
      setEmail("");
      setShowAddModal(false);
      await loadCustomers();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Could not add customer");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0e12] text-slate-200">
      <div className="mx-auto max-w-[1400px] px-5 py-8 lg:px-9">
        <button
          onClick={() => navigate("/dashboard")}
          className="mb-7 flex items-center gap-2 text-sm text-slate-400 transition hover:text-lime-300"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </button>

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-lime-300">
              <Users size={14} />
              Workspace management
            </div>
            <h1 className="display-font text-3xl font-bold tracking-tight text-white">
              Customers<span className="text-lime-300">.</span>
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage customers who belong to this workspace.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-300 px-5 py-3 text-sm font-bold text-black transition hover:bg-lime-200"
            >
              <UserPlus size={16} />
              Add customer
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#11161d] p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">Total customers</p>
              <Users size={18} className="text-lime-300" />
            </div>
            <p className="display-font mt-4 text-3xl font-bold text-white">
              {members.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#11161d] p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">Active customers</p>
              <CheckCircle2 size={18} className="text-cyan-300" />
            </div>
            <p className="display-font mt-4 text-3xl font-bold text-white">
              {members.filter((member) => member.is_active).length}
            </p>
          </div>
        </div>

        <div className="mt-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11161d]">
          <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="display-font text-base font-semibold text-white">
                Customer directory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Search and manage workspace customers.
              </p>
            </div>

            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search customers..."
                  className="w-full rounded-xl border border-white/10 bg-[#0c1117] py-2.5 pl-9 pr-4 text-xs text-white outline-none placeholder:text-slate-600 focus:border-lime-300/40 sm:w-64"
                />
              </div>
              <button
                onClick={loadCustomers}
                className="flex items-center justify-center rounded-xl border border-white/10 px-3 text-slate-400 transition hover:text-white"
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-white/[0.025]">
                <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Account status</th>
                  <th className="px-6 py-4 font-semibold">Joined workspace</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Member type
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center">
                      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <RefreshCw size={15} className="animate-spin" />
                        Loading customers...
                      </span>
                    </td>
                  </tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center">
                      <UserRound
                        size={26}
                        className="mx-auto mb-3 text-slate-600"
                      />
                      <p className="text-sm text-slate-400">
                        No customers found.
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Add an existing SupportFlow user to get started.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="transition hover:bg-white/[0.025]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.07] text-xs font-bold text-cyan-300">
                            {initials(customer.name)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {customer.name}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                              <Mail size={11} />
                              {customer.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              customer.is_active
                                ? "bg-lime-300"
                                : "bg-rose-400"
                            }`}
                          />
                          {customer.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {dateLabel(customer.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
                          Customer
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-white/[0.06] px-5 py-4 text-xs text-slate-600">
            Customers must have an existing SupportFlow account before they can
            be added to this workspace.
          </div>
        </div>
      </div>

      {isAdmin && showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141a22] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-300">
                  <UserPlus size={19} />
                </div>
                <h2 className="display-font text-lg font-bold text-white">
                  Add a customer
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Add an existing SupportFlow user to this workspace.
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="mt-6">
              <label className="mb-2 block text-xs font-semibold text-slate-400">
                Customer email
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="customer@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#0c1117] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
                />
              </div>
              <p className="mt-2 text-[11px] leading-5 text-slate-600">
                The customer must already have a registered, active account.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-400 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding || !email.trim()}
                  className="flex-1 rounded-xl bg-lime-300 px-4 py-3 text-xs font-bold text-black hover:bg-lime-200 disabled:opacity-40"
                >
                  {adding ? "Adding..." : "Add customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
