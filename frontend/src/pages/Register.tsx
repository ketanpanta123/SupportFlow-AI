
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Headset,
  UserRound,
  Mail,
  LockKeyhole,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const getSafeDestination = () => {
    const returnTo = searchParams.get("returnTo");

    if (
      returnTo &&
      returnTo.startsWith("/") &&
      !returnTo.startsWith("//")
    ) {
      return returnTo;
    }

    return "/dashboard";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await register(name, email, password);

      toast.success("Account created successfully!");

      navigate(getSafeDestination(), { replace: true });
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Registration failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const returnTo = searchParams.get("returnTo");

  const loginLink = returnTo
    ? `/login?returnTo=${encodeURIComponent(getSafeDestination())}`
    : "/login";

  return (
    <main className="min-h-screen bg-[#0b0e12] grid-bg flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-[#c5f467] text-[#10150b] flex items-center justify-center">
            <Headset size={23} />
          </div>

          <span className="display-font text-2xl font-bold">
            support<span className="text-[#c5f467]">flow</span>
          </span>
        </div>

        <div className="glass rounded-[28px] p-8 sm:p-9">
          <p className="text-[#c5f467] text-xs font-semibold tracking-[0.2em] uppercase mb-3">
            Get started
          </p>

          <h1 className="display-font text-3xl font-semibold">
            Create your account
          </h1>

          <p className="text-sm text-[#8d9897] mt-3 mb-8">
            Start building better customer relationships.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm mb-2">
                Full name
              </label>

              <div className="relative">
                <UserRound
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#697574]"
                  size={18}
                />

                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-[#0d1215] border border-white/[0.09] rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-[#c5f467]/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2">
                Email address
              </label>

              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#697574]"
                  size={18}
                />

                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full bg-[#0d1215] border border-white/[0.09] rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-[#c5f467]/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#697574]"
                  size={18}
                />

                <input
                  required
                  type="password"
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full bg-[#0d1215] border border-white/[0.09] rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-[#c5f467]/60"
                />
              </div>

              <p className="text-xs text-[#697574] mt-2">
                Use a number, special character, uppercase and lowercase letters.
              </p>
            </div>

            <button
              disabled={submitting}
              className="w-full bg-[#c5f467] hover:bg-[#d4ff83] disabled:opacity-60 text-[#11170b] font-bold rounded-xl py-4 flex justify-center items-center gap-2 transition"
            >
              {submitting ? "Creating account..." : "Create account"}

              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="text-center text-sm text-[#8d9897] mt-7">
            Already have an account?{" "}
            <Link
              to={loginLink}
              className="text-[#c5f467] font-semibold hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
