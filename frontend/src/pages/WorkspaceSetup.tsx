
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  ArrowRight,
  Plus,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Headset,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
  createOrganization,
  getMyWorkspaces,
  type MyWorkspace,
} from "../api/organizations";

export default function WorkspaceSetup() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<"select" | "create">("select");
  const [workspaces, setWorkspaces] = useState<MyWorkspace[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const makeSlug = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const loadWorkspaces = async () => {
    setLoading(true);

    try {
      const data = await getMyWorkspaces();
      setWorkspaces(data);
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail ||
          "Could not load your workspaces."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspaces();
  }, []);

  const selectWorkspace = (workspace: MyWorkspace) => {
    setSelectedId(workspace.organization_id);

    localStorage.setItem(
      "supportflow_org_id",
      workspace.organization_id
    );

    localStorage.setItem(
      "supportflow_org_name",
      workspace.organization_name
    );

    toast.success(`Connected to ${workspace.organization_name}`);

    navigate("/dashboard", { replace: true });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    const slug = makeSlug(name);

    if (!slug) {
      toast.error("Please enter a valid organization name.");
      return;
    }

    setCreating(true);

    try {
      const organization = await createOrganization(name.trim(), slug);

      localStorage.setItem("supportflow_org_id", organization.id);
      localStorage.setItem("supportflow_org_name", organization.name);

      toast.success("Workspace created successfully!");
      navigate("/dashboard", { replace: true });
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.error?.message ||
          "Could not create workspace."
      );
    } finally {
      setCreating(false);
    }
  };

  const roleIcon = (role: string) => {
    if (role === "admin") return ShieldCheck;
    if (role === "agent") return Headset;
    return UserRound;
  };

  const roleColor = (role: string) => {
    if (role === "admin") return "text-[#c5f467] bg-[#c5f467]/10";
    if (role === "agent") return "text-cyan-300 bg-cyan-300/10";
    return "text-violet-300 bg-violet-300/10";
  };

  return (
    <main className="min-h-screen bg-[#0b0e12] grid-bg flex items-center justify-center p-5">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-9">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#c5f467] text-[#10150b] flex items-center justify-center mb-5 lime-glow">
            <Building2 size={27} />
          </div>

          <p className="text-[#c5f467] uppercase tracking-[0.2em] text-xs font-bold mb-3">
            Your workspace
          </p>

          <h1 className="display-font text-4xl font-semibold">
            Where should we begin?
          </h1>

          <p className="text-[#8d9897] mt-3">
            Select an existing organization or create a new one.
          </p>
        </div>

        <div className="glass rounded-[28px] p-6 sm:p-9">
          <div className="grid grid-cols-2 gap-3 mb-7">
            <button
              onClick={() => setMode("select")}
              className={`rounded-xl p-4 border text-left transition ${
                mode === "select"
                  ? "border-[#c5f467]/50 bg-[#c5f467]/[0.08]"
                  : "border-white/[0.07] bg-white/[0.02]"
              }`}
            >
              <Building2
                size={20}
                className={
                  mode === "select" ? "text-[#c5f467]" : "text-gray-400"
                }
              />
              <p className="font-semibold mt-3">My workspaces</p>
              <p className="text-xs text-[#899492] mt-1">
                Select an organization
              </p>
            </button>

            <button
              onClick={() => setMode("create")}
              className={`rounded-xl p-4 border text-left transition ${
                mode === "create"
                  ? "border-[#c5f467]/50 bg-[#c5f467]/[0.08]"
                  : "border-white/[0.07] bg-white/[0.02]"
              }`}
            >
              <Plus
                size={20}
                className={
                  mode === "create" ? "text-[#c5f467]" : "text-gray-400"
                }
              />
              <p className="font-semibold mt-3">Create workspace</p>
              <p className="text-xs text-[#899492] mt-1">
                Start something new
              </p>
            </button>
          </div>

          {mode === "select" ? (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-semibold">Your organizations</h2>
                  <p className="text-xs text-[#899492] mt-1">
                    Choose where you want to work.
                  </p>
                </div>

                <button
                  onClick={loadWorkspaces}
                  disabled={loading}
                  className="p-2 rounded-lg border border-white/10 text-[#899492] hover:text-[#c5f467] transition"
                  title="Refresh workspaces"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>
              </div>

              {loading ? (
                <div className="py-12 text-center">
                  <div className="w-9 h-9 border-2 border-[#c5f467] border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-sm text-[#899492] mt-4">
                    Loading your workspaces...
                  </p>
                </div>
              ) : workspaces.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-white/10 rounded-2xl">
                  <Building2
                    size={28}
                    className="mx-auto text-[#899492] mb-3"
                  />
                  <h3 className="font-semibold">No workspaces yet</h3>
                  <p className="text-sm text-[#899492] mt-2 max-w-xs mx-auto">
                    You haven't joined or created an organization yet.
                  </p>
                  <button
                    onClick={() => setMode("create")}
                    className="mt-5 text-sm font-semibold text-[#c5f467] hover:text-[#d4ff83]"
                  >
                    Create your first workspace <ArrowRight size={15} className="inline ml-1" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {workspaces.map((workspace) => {
                    const RoleIcon = roleIcon(workspace.role);

                    return (
                      <button
                        key={workspace.organization_id}
                        onClick={() => selectWorkspace(workspace)}
                        disabled={selectedId !== null}
                        className="w-full text-left rounded-2xl border border-white/[0.08] bg-white/[0.02] hover:bg-[#c5f467]/[0.05] hover:border-[#c5f467]/40 p-4 flex items-center gap-4 transition disabled:opacity-60"
                      >
                        <div className="w-12 h-12 shrink-0 rounded-xl bg-[#c5f467]/10 text-[#c5f467] flex items-center justify-center">
                          <Building2 size={22} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">
                            {workspace.organization_name}
                          </p>

                          <p className="text-xs text-[#899492] mt-1 truncate">
                            /{workspace.organization_slug}
                          </p>

                          <span
                            className={`inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-[10px] font-semibold capitalize ${roleColor(workspace.role)}`}
                          >
                            <RoleIcon size={12} />
                            {workspace.role}
                          </span>
                        </div>

                        {selectedId === workspace.organization_id ? (
                          <RefreshCw
                            size={18}
                            className="text-[#c5f467] animate-spin"
                          />
                        ) : (
                          <ArrowRight
                            size={19}
                            className="text-[#899492]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="block text-sm mb-2">
                  Organization name
                </label>

                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Acme Technologies"
                  className="w-full bg-[#0d1215] border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-[#c5f467]/60"
                />
              </div>

              {name.trim() && (
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                  <p className="text-xs text-[#899492]">
                    Workspace URL identifier
                  </p>
                  <p className="text-sm text-[#c5f467] mt-1">
                    {makeSlug(name)}
                  </p>
                </div>
              )}

              <button
                disabled={creating}
                className="w-full bg-[#c5f467] text-[#10150b] font-bold rounded-xl py-4 flex items-center justify-center gap-2 hover:bg-[#d4ff83] disabled:opacity-60 transition"
              >
                {creating ? "Creating..." : "Create workspace"}
                {!creating && <ArrowRight size={18} />}
              </button>
            </form>
          )}

          <div className="flex items-center gap-3 border-t border-white/[0.07] mt-7 pt-6 text-xs text-[#899492]">
            <Sparkles size={15} className="text-[#c5f467]" />
            AI-powered support, organized around your team.
          </div>
        </div>
      </div>
    </main>
  );
}
