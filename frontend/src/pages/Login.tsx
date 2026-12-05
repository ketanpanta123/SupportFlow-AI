
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";import { ArrowRight, Eye, EyeOff, Headset, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchParams] = useSearchParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await login(email, password);
      toast.success("Welcome back!");
      const returnTo = searchParams.get("returnTo");

const destination =
  returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//")
    ? returnTo
    : "/dashboard";

navigate(destination, { replace: true });
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Unable to sign in. Check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0e12] grid-bg flex items-center justify-center p-5 relative overflow-hidden">
      <div className="absolute -top-40 -left-32 w-[500px] h-[500px] bg-[#c5f467]/[0.06] blur-[120px] rounded-full" />
      <div className="absolute -bottom-48 -right-32 w-[500px] h-[500px] bg-cyan-400/[0.06] blur-[120px] rounded-full" />

      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-12 items-center relative z-10">
        <section className="hidden lg:block">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-11 h-11 rounded-2xl bg-[#c5f467] text-[#10150b] flex items-center justify-center">
              <Headset size={23} strokeWidth={2.5} />
            </div>
            <span className="display-font text-2xl font-bold tracking-tight">
              support<span className="text-[#c5f467]">flow</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#c5f467]/20 bg-[#c5f467]/[0.07] px-3 py-2 text-xs text-[#c5f467] mb-7">
            <Sparkles size={14} />
            AI-powered customer experience
          </div>

          <h1 className="display-font text-6xl xl:text-7xl font-semibold leading-[1.08] tracking-tight">
            Support that
            <br />
            moves at the
            <br />
            <span className="text-[#c5f467]">speed of now.</span>
          </h1>

          <p className="text-[#929c9d] text-lg leading-8 max-w-md mt-7">
            One workspace for every conversation. Let AI handle the busywork
            while your team focuses on people.
          </p>

          <div className="glass rounded-2xl p-5 mt-14 max-w-md lime-glow">
            <div className="flex items-center justify-between mb-5">
              <span className="text-sm text-[#9da7a4]">AI resolution assistant</span>
              <span className="text-xs text-[#c5f467] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#c5f467] animate-pulse" />
                Active
              </span>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-xl bg-[#c5f467]/10 text-[#c5f467] flex items-center justify-center shrink-0">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-medium">Ticket analyzed successfully</p>
                <p className="text-xs text-[#929c9d] mt-1 leading-5">
                  Priority identified · Sentiment detected · Reply drafted for human review
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full max-w-md mx-auto">
          <div className="lg:hidden flex justify-center items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-[#c5f467] text-[#10150b] flex items-center justify-center">
              <Headset size={22} />
            </div>
            <span className="display-font text-2xl font-bold">
              support<span className="text-[#c5f467]">flow</span>
            </span>
          </div>

          <div className="glass rounded-[28px] p-7 sm:p-9 shadow-2xl">
            <div className="mb-8">
              <p className="text-[#c5f467] text-xs font-semibold tracking-[0.2em] uppercase mb-3">
                Welcome back
              </p>
              <h2 className="display-font text-3xl font-semibold">Sign in to your workspace</h2>
              <p className="text-[#8d9897] text-sm mt-3">
                Your team and customers are waiting.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm text-[#c5ceca] mb-2">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#697574]" size={18} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-[#0d1215] border border-white/[0.09] rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-[#c5f467]/60 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-[#c5ceca] mb-2">Password</label>
                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[#697574]" size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-[#0d1215] border border-white/[0.09] rounded-xl py-3.5 pl-12 pr-12 text-sm outline-none focus:border-[#c5f467]/60 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#697574]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                disabled={submitting}
                className="w-full bg-[#c5f467] hover:bg-[#d4ff83] disabled:opacity-60 text-[#11170b] font-bold rounded-xl py-4 flex justify-center items-center gap-2 transition-all hover:shadow-[0_0_28px_rgba(197,244,103,0.2)]"
              >
                {submitting ? "Signing in..." : "Sign in to SupportFlow"}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="text-center text-sm text-[#8d9897] mt-7">
              New to SupportFlow?{" "}
              <Link to="/register" className="text-[#c5f467] font-semibold hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-[#596563] mt-6">
            Secure workspace · AI-assisted, human-approved
          </p>
        </section>
      </div>
    </main>
  );
}
