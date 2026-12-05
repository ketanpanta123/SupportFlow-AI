
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  UserPlus,
  Users,
  ShieldCheck,
  UserRound,
  X,
  Mail,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import {
  getMembers,
  addAgent,
  updateMemberRole,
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

export default function Team() {
  const navigate = useNavigate();
  const orgId = localStorage.getItem("supportflow_org_id") || "";

  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);
  const [currentRole, setCurrentRole] = useState<string | null>(null);

  useEffect(() => {
    if (!orgId) return;

    getMyMembership(orgId)
      .then((membership) => {
        setCurrentRole(membership.role);
      })
      .catch(() => {
        setCurrentRole(null);
        toast.error("Could not verify your workspace role");
      });
  }, [orgId]);

  const isAdmin = currentRole === "admin";

  const loadMembers = useCallback(async () => {
    if (!orgId) {
      setLoading(false);
      toast.error("Workspace not found");
      return;
    }

    setLoading(true);
    try {
      setMembers(await getMembers(orgId));
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not load team members"
      );
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        roleFilter === "all" || member.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [members, search, roleFilter]);

  const admins = members.filter((member) => member.role === "admin").length;
  const agents = members.filter((member) => member.role === "agent").length;

  async function handleAddAgent(event: React.FormEvent) {
    event.preventDefault();

    if (!isAdmin) {
      toast.error("Only administrators can add agents");
      return;
    }

    if (!email.trim()) return;

    setAdding(true);
    try {
      await addAgent(orgId, email.trim());
      toast.success("Agent added to your team");
      setEmail("");
      setShowAddModal(false);
      await loadMembers();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Could not add agent");
    } finally {
      setAdding(false);
    }
  }

  async function handleRoleChange(
    member: OrganizationMember,
    role: "admin" | "agent"
  ) {
    if (!isAdmin) {
      toast.error("Only administrators can change member roles");
      return;
    }

    if (member.role === role) return;

    setUpdatingRole(member.id);
    try {
      const updated = await updateMemberRole(orgId, member.id, role);
setMembers((current) =>
  current.map((item) =>
    item.id === member.id
      ? { ...item, role: updated.role }
      : item
  )
);
      toast.success(`${member.name}'s role updated`);
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not update member role"
      );
    } finally {
      setUpdatingRole(null);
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
              Your team<span className="text-lime-300">.</span>
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your support team and organization roles.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-300 px-5 py-3 text-sm font-bold text-black transition hover:bg-lime-200"
            >
              <UserPlus size={16} />
              Add agent
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total members",
              value: members.length,
              icon: Users,
              color: "text-lime-300",
            },
            {
              label: "Administrators",
              value: admins,
              icon: ShieldCheck,
              color: "text-cyan-300",
            },
            {
              label: "Support agents",
              value: agents,
              icon: UserRound,
              color: "text-violet-300",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/[0.08] bg-[#11161d] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <Icon size={18} className={stat.color} />
                </div>
                <p className="display-font mt-4 text-3xl font-bold text-white">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11161d]">
          <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="display-font text-base font-semibold text-white">
                Team directory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {members.length} registered organization members
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email..."
                  className="w-full rounded-xl border border-white/10 bg-[#0c1117] py-2.5 pl-9 pr-4 text-xs text-white outline-none placeholder:text-slate-600 focus:border-lime-300/40 sm:w-64"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#0c1117] px-3 py-2.5 text-xs text-slate-300 outline-none focus:border-lime-300/40"
              >
                <option value="all">All roles</option>
                <option value="admin">Admins</option>
                <option value="agent">Agents</option>
                <option value="customer">Customers</option>
              </select>

              <button
                onClick={loadMembers}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs text-slate-400 transition hover:text-white"
              >
                <RefreshCw size={13} />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-white/[0.025]">
                <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-semibold">Member</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Joined</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Manage role
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <RefreshCw size={15} className="animate-spin" />
                        Loading team...
                      </span>
                    </td>
                  </tr>
                ) : filteredMembers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-16 text-center text-sm text-slate-500"
                    >
                      No team members found.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((member) => (
                    <tr
                      key={member.id}
                      className="transition hover:bg-white/[0.025]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-lime-300/10 bg-lime-300/[0.07] text-xs font-bold text-lime-300">
                            {initials(member.name)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {member.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                            member.role === "admin"
                              ? "border-cyan-300/20 bg-cyan-300/10 text-cyan-300"
                              : member.role === "agent"
                                ? "border-violet-300/20 bg-violet-300/10 text-violet-300"
                                : "border-slate-400/20 bg-slate-400/10 text-slate-300"
                          }`}
                        >
                          {member.role}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              member.is_active
                                ? "bg-lime-300"
                                : "bg-rose-400"
                            }`}
                          />
                          {member.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {dateLabel(member.created_at)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        {member.role === "customer" ? (
                          <span className="text-xs text-slate-600">
                            Customer
                          </span>
                        ) : isAdmin ? (
                          <select
                            value={member.role}
                            disabled={updatingRole === member.id}
                            onChange={(event) =>
                              handleRoleChange(
                                member,
                                event.target.value as "admin" | "agent"
                              )
                            }
                            className="rounded-lg border border-white/10 bg-[#0c1117] px-3 py-2 text-xs text-slate-300 outline-none focus:border-lime-300/40 disabled:opacity-50"
                          >
                            <option value="admin">Admin</option>
                            <option value="agent">Agent</option>
                          </select>
                        ) : (
                          <span className="text-xs text-slate-600">
                            View only
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-white/[0.06] px-5 py-4 text-xs text-slate-600">
            Role changes apply immediately. Customer roles cannot be changed
            here.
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
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-lime-300/10 text-lime-300">
                  <UserPlus size={19} />
                </div>
                <h2 className="display-font text-lg font-bold text-white">
                  Add a team member
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Invite an existing registered user as an agent.
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleAddAgent} className="mt-6">
              <label className="mb-2 block text-xs font-semibold text-slate-400">
                Email address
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
                  placeholder="agent@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#0c1117] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-lime-300/50"
                />
              </div>
              <p className="mt-2 text-[11px] leading-5 text-slate-600">
                The user must already have a SupportFlow account and must not
                already belong to this workspace.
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
                  {adding ? "Adding..." : "Add agent"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
