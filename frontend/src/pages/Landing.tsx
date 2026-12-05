
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Zap,
  MessageSquare,
  Headset,
  CheckCircle2,
  Menu,
  X,
} from "lucide-react";

export default function Landing() {
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(
      `/organizations${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`
    );
  };

  return (
    <div className="min-h-screen bg-[#080B12] text-white overflow-hidden">
      {/* Navigation */}
      <nav className="relative z-20 border-b border-white/10 bg-[#080B12]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400 flex items-center justify-center">
              <Headset className="text-black" size={23} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Support<span className="text-lime-400">Flow</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-9 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition">
              Features
            </a>
            <Link to="/organizations" className="hover:text-white transition">
              Organizations
            </Link>
            <a href="#about" className="hover:text-white transition">
              About
            </a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm text-gray-300 hover:text-white transition"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-lg bg-lime-400 text-black text-sm font-semibold hover:bg-lime-300 transition"
            >
              Get started
            </Link>
          </div>

          <button
            className="md:hidden text-white"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-white/10 px-6 py-5 flex flex-col gap-5 bg-[#0D111B]">
            <Link to="/organizations" onClick={() => setMobileMenu(false)}>
              Organizations
            </Link>
            <Link to="/login" onClick={() => setMobileMenu(false)}>
              Log in
            </Link>
            <Link to="/register" onClick={() => setMobileMenu(false)}>
              Get started
            </Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <main>
        <section className="relative px-6 pt-24 pb-28 md:pt-32 md:pb-36">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-lime-400/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="relative max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-lime-400/20 bg-lime-400/5 text-lime-300 text-xs font-medium mb-9">
              <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
              CUSTOMER SUPPORT, REIMAGINED
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.08]">
              Support that flows.
              <br />
              <span className="text-lime-400">Solutions that matter.</span>
            </h1>

            <p className="mt-8 text-gray-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              One place to connect with organizations, raise support tickets,
              track issues, and get the help you need. Simple, transparent,
              and powered by intelligent support.
            </p>

            {/* Organization Search */}
            <form
              onSubmit={handleSearch}
              className="mt-11 max-w-2xl mx-auto"
            >
              <div className="flex flex-col sm:flex-row gap-3 p-2 rounded-2xl border border-white/10 bg-[#111722] shadow-2xl shadow-black/30">
                <div className="flex items-center gap-3 flex-1 px-4">
                  <Search className="text-gray-500 shrink-0" size={21} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search for an organization..."
                    className="w-full bg-transparent py-3 text-white outline-none placeholder:text-gray-500 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-lime-400 text-black font-semibold text-sm hover:bg-lime-300 transition"
                >
                  Find support
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-5 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-lime-400" />
                Easy ticket tracking
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-lime-400" />
                Direct organization support
              </span>
            </div>

            <div className="mt-9">
              <Link
                to="/organizations"
                className="inline-flex items-center gap-2 text-sm text-lime-300 hover:text-lime-200 transition"
              >
                Explore all organizations
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="border-t border-white/10 bg-[#0C1019] px-6 py-24"
        >
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-16">
              <p className="text-lime-400 text-xs font-bold tracking-[0.2em] uppercase">
                Everything in one place
              </p>
              <h2 className="mt-4 text-3xl md:text-4xl font-bold tracking-tight">
                Support without the complexity.
              </h2>
              <p className="mt-4 text-gray-400 leading-relaxed">
                From raising a ticket to getting it resolved, SupportFlow
                makes every step easier.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              <FeatureCard
                icon={<MessageSquare size={23} />}
                title="Raise support tickets"
                description="Explain your issue and create a support ticket directly with the organization."
              />

              <FeatureCard
                icon={<Zap size={23} />}
                title="AI-assisted support"
                description="Help support teams understand, categorize, and respond to issues faster."
              />

              <FeatureCard
                icon={<ShieldCheck size={23} />}
                title="Track every update"
                description="Stay informed about your ticket status and communicate with support teams."
              />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="about" className="px-6 py-24">
          <div className="max-w-5xl mx-auto rounded-3xl border border-lime-400/20 bg-gradient-to-br from-lime-400/10 to-[#111722] p-9 md:p-16 text-center">
            <h2 className="text-3xl md:text-4xl font-bold">
              Need help from an organization?
            </h2>
            <p className="mt-5 text-gray-400 max-w-xl mx-auto leading-relaxed">
              Find your organization, join its support portal, and get started
              with a better support experience.
            </p>
            <Link
              to="/organizations"
              className="mt-9 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-lime-400 text-black font-semibold hover:bg-lime-300 transition"
            >
              Explore organizations
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-5">
          <Link to="/" className="font-bold text-lg">
            Support<span className="text-lime-400">Flow</span>
          </Link>

          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} SupportFlow. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm text-gray-500">
            <Link to="/login" className="hover:text-white transition">
              Login
            </Link>
            <Link to="/register" className="hover:text-white transition">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-[#111722] p-8 hover:border-lime-400/30 transition duration-300">
      <div className="w-12 h-12 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center group-hover:bg-lime-400 group-hover:text-black transition">
        {icon}
      </div>

      <h3 className="mt-7 text-lg font-semibold">{title}</h3>

      <p className="mt-3 text-sm text-gray-400 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
