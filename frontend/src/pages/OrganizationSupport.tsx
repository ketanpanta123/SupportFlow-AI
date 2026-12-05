
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Headset,
  Building2,
  ArrowRight,
  LogIn,
  UserPlus,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import {
  getPublicOrganization,
  getMyMembership,
  joinOrganization,
  type OrganizationDetails,
  type Membership,
} from "../api/organizations";

import CustomerDashboard from "./CustomerDashboard";

export default function OrganizationSupport() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [organization, setOrganization] =
    useState<OrganizationDetails | null>(null);

  const [membership, setMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPortal() {
      if (!slug) {
        setError("Invalid organization link.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const organizationData = await getPublicOrganization(slug);

        if (!active) return;

        setOrganization(organizationData);

        if (user) {
          try {
            const membershipData = await getMyMembership(
              organizationData.id
            );

            if (active) {
              setMembership(membershipData);

                localStorage.setItem("supportflow_org_id", organizationData.id);
                localStorage.setItem("supportflow_org_name", organizationData.name);
            }
          } catch (membershipError: any) {
            if (membershipError.response?.status === 403) {
              if (active) setMembership(null);
            } else {
              throw membershipError;
            }
          }
        } else {
          setMembership(null);
        }
      } catch (err: any) {
        if (active) {
          setError(
            err.response?.data?.detail ||
              err.response?.data?.error?.message ||
              "Unable to load this support portal."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPortal();

    return () => {
      active = false;
    };
  }, [slug, user]);

  const handleJoin = async () => {
    if (!organization) return;

    if (!user) {
      navigate(
        `/login?returnTo=${encodeURIComponent(`/support/${organization.slug}`)}`
      );
      return;
    }

    setJoining(true);

    try {
      const result = await joinOrganization(organization.id);

      localStorage.setItem("supportflow_org_id", organization.id);
      localStorage.setItem("supportflow_org_name", organization.name);
      setMembership(result);
      toast.success("You successfully joined the organization!");
    } catch (err: any) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.error?.message ||
        "Unable to join this organization.";

      if (err.response?.status === 409) {
        try {
          const existingMembership = await getMyMembership(organization.id);

          localStorage.setItem("supportflow_org_id", organization.id);
          localStorage.setItem("supportflow_org_name", organization.name);
          setMembership(existingMembership);
          toast.success("You're already a member!");
        } catch {
          toast.error(message);
        }
      } else {
        toast.error(message);
      }
    } finally {
      setJoining(false);
    }
  };

  const handleLogin = () => {
    if (!organization) return;

    const returnTo = searchParams.get("returnTo") || `/support/${organization.slug}`;

    navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B12] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-lime-400 mx-auto" size={35} />
          <p className="mt-4 text-sm text-gray-400">
            Loading support portal...
          </p>
        </div>
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="min-h-screen bg-[#080B12] text-white flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <Building2 className="mx-auto text-gray-500" size={45} />
          <h1 className="mt-6 text-2xl font-bold">
            Support portal unavailable
          </h1>
          <p className="mt-3 text-gray-400 text-sm">
            {error || "We couldn't find this organization."}
          </p>
          <Link
            to="/organizations"
            className="inline-flex items-center gap-2 mt-7 text-lime-400"
          >
            Explore organizations <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  // Existing members get the appropriate workspace.
  if (membership?.role === "customer") {
    return (
      <CustomerDashboard
        organizationId={organization.id}
        organizationName={organization.name}
      />
    );
  }

  if (membership?.role === "admin" || membership?.role === "agent") {
    return <StaffRedirect />;
  }

  return (
    <div className="min-h-screen bg-[#080B12] text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400 text-black flex items-center justify-center">
              <Headset size={23} />
            </div>
            <span className="text-xl font-bold">
              Support<span className="text-lime-400">Flow</span>
            </span>
          </Link>

          {user ? (
            <span className="text-sm text-gray-400">
              Signed in as {user.name}
            </span>
          ) : (
            <div className="flex items-center gap-5">
              <button
                onClick={handleLogin}
                className="text-sm text-gray-300 hover:text-white"
              >
                Log in
              </button>
              <Link
                to={`/register?returnTo=${encodeURIComponent(`/support/${organization.slug}`)}`}
                className="px-5 py-2.5 rounded-lg bg-lime-400 text-black text-sm font-semibold hover:bg-lime-300 transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Organization hero */}
      <main className="max-w-5xl mx-auto px-6 py-20 md:py-28">
        <div className="text-center">
          <div className="mx-auto w-24 h-24 rounded-3xl border border-white/10 bg-[#111722] flex items-center justify-center overflow-hidden">
            {organization.logo_url ? (
              <img
                src={organization.logo_url}
                alt={`${organization.name} logo`}
                className="w-full h-full object-cover"
              />
            ) : (
              <Building2 size={40} className="text-lime-400" />
            )}
          </div>

          <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-lime-400/20 bg-lime-400/5 text-lime-300 text-xs">
            <span className="w-2 h-2 rounded-full bg-lime-400" />
            Official support portal
          </div>

          <h1 className="mt-7 text-4xl md:text-6xl font-bold tracking-tight">
            {organization.name}
          </h1>

          <p className="mt-6 text-gray-400 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            {organization.description ||
              `Welcome to ${organization.name}'s support center. Join us to submit requests and track your support conversations.`}
          </p>

          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
            {user ? (
              <button
                onClick={handleJoin}
                disabled={joining}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-lime-400 text-black font-semibold hover:bg-lime-300 disabled:opacity-60 transition"
              >
                {joining ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <UserPlus size={19} />
                )}
                {joining ? "Joining..." : "Join organization"}
              </button>
            ) : (
              <>
                <button
                  onClick={handleLogin}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-lime-400 text-black font-semibold hover:bg-lime-300 transition"
                >
                  <LogIn size={19} />
                  Log in to join
                </button>

                <Link
                  to={`/register?returnTo=${encodeURIComponent(`/support/${organization.slug}`)}`}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-white/15 text-white font-semibold hover:bg-white/5 transition"
                >
                  Create account
                  <ArrowRight size={18} />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-24 grid md:grid-cols-3 gap-5">
          <Benefit
            icon={<CheckCircle2 size={23} />}
            title="Easy support requests"
            description="Submit issues directly to the organization's support team."
          />
          <Benefit
            icon={<ShieldCheck size={23} />}
            title="Track progress"
            description="Stay updated as your support requests move forward."
          />
          <Benefit
            icon={<MessageSquareIcon />}
            title="Direct communication"
            description="Keep your conversations and support activity organized."
          />
        </div>
      </main>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-gray-500">
        Powered by SupportFlow AI
      </footer>
    </div>
  );
}

function StaffRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/dashboard", { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#080B12] flex items-center justify-center">
      <Loader2 className="animate-spin text-lime-400" size={30} />
    </div>
  );
}

function Benefit({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111722] p-7">
      <div className="w-12 h-12 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center">
        {icon}
      </div>
      <h3 className="mt-6 font-semibold">{title}</h3>
      <p className="mt-3 text-sm text-gray-400 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function MessageSquareIcon() {
  return <Headset size={23} />;
}
