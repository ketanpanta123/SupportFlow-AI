
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  ArrowRight,
  Building2,
  Headset,
  Loader2,
  RefreshCw,
  X,
  Globe,
} from "lucide-react";

import {
  getPublicOrganizations,
  type PublicOrganization,
} from "../api/organizations";

export default function OrganizationDirectory() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [organizations, setOrganizations] = useState<PublicOrganization[]>([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const searchQuery = searchParams.get("search") || "";

  useEffect(() => {
    let cancelled = false;

    const fetchOrganizations = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getPublicOrganizations(searchQuery);

        if (!cancelled) {
          setOrganizations(data);
        }
      } catch {
        if (!cancelled) {
          setError(
            "We couldn't load organizations. Please check your connection and try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchOrganizations();

    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmed = search.trim();

    if (trimmed) {
      setSearchParams({ search: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const clearSearch = () => {
    setSearch("");
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#080B12] text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10 bg-[#080B12]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400 flex items-center justify-center">
              <Headset className="text-black" size={23} />
            </div>

            <span className="text-xl font-bold">
              Support<span className="text-lime-400">Flow</span>
            </span>
          </Link>

          <div className="flex items-center gap-5">
            <Link
              to="/login"
              className="text-sm text-gray-400 hover:text-white transition"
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
        </div>
      </nav>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        {/* Heading */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-lime-400 text-xs font-bold tracking-[0.2em] uppercase">
            <Globe size={15} />
            Support directory
          </div>

          <h1 className="mt-5 text-4xl md:text-5xl font-bold tracking-tight">
            Find the organization
            <br />
            <span className="text-lime-400">you need support from.</span>
          </h1>

          <p className="mt-5 text-gray-400 leading-relaxed max-w-xl">
            Discover organizations on SupportFlow and connect directly with
            their customer support teams.
          </p>
        </div>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="mt-12 max-w-2xl flex flex-col sm:flex-row gap-3"
        >
          <div className="flex-1 flex items-center gap-3 px-4 rounded-xl border border-white/10 bg-[#111722] focus-within:border-lime-400/50 transition">
            <Search size={19} className="text-gray-500 shrink-0" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search organizations..."
              className="w-full py-4 bg-transparent outline-none text-white text-sm placeholder:text-gray-500"
            />

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="text-gray-500 hover:text-white"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-lime-400 text-black font-semibold text-sm hover:bg-lime-300 transition"
          >
            Search
            <ArrowRight size={17} />
          </button>
        </form>

        {/* Results heading */}
        <div className="mt-16 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">
              {searchQuery ? "Search results" : "Explore organizations"}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {loading
                ? "Finding organizations..."
                : `${organizations.length} ${
                    organizations.length === 1
                      ? "organization"
                      : "organizations"
                  } found`}
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <Loader2
              size={34}
              className="text-lime-400 animate-spin"
            />

            <p className="mt-5 text-gray-400 text-sm">
              Loading organizations...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-10 p-8 rounded-2xl border border-red-400/20 bg-red-400/5 text-center">
            <p className="text-red-300">{error}</p>

            <button
              onClick={() => setSearchParams(
                searchQuery ? { search: searchQuery } : {}
              )}
              className="mt-5 inline-flex items-center gap-2 text-sm text-lime-400 hover:text-lime-300"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && organizations.length === 0 && (
          <div className="mt-10 py-20 rounded-2xl border border-white/10 bg-[#0D121C] text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
              <Building2 size={30} className="text-gray-500" />
            </div>

            <h3 className="mt-6 text-xl font-semibold">
              No organizations found
            </h3>

            <p className="mt-3 text-sm text-gray-500 max-w-md mx-auto">
              {searchQuery
                ? `We couldn't find an organization matching "${searchQuery}". Try another search.`
                : "There are currently no publicly discoverable organizations."}
            </p>

            {searchQuery && (
              <button
                onClick={clearSearch}
                className="mt-7 px-5 py-3 rounded-lg bg-lime-400 text-black text-sm font-semibold hover:bg-lime-300 transition"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Organization cards */}
        {!loading && !error && organizations.length > 0 && (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {organizations.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-20 px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <Link to="/" className="font-bold text-lg">
            Support<span className="text-lime-400">Flow</span>
          </Link>

          <p className="text-xs text-gray-500">
            Find support. Get solutions. Stay informed.
          </p>
        </div>
      </footer>
    </div>
  );
}

function OrganizationCard({
  organization,
}: {
  organization: PublicOrganization;
}) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-[#111722] p-6 hover:border-lime-400/40 hover:-translate-y-1 transition duration-300">
      <div className="flex items-start justify-between">
        <div className="w-14 h-14 rounded-xl border border-white/10 bg-[#1A2230] flex items-center justify-center overflow-hidden">
          {organization.logo_url ? (
            <img
              src={organization.logo_url}
              alt={`${organization.name} logo`}
              className="w-full h-full object-cover"
            />
          ) : (
            <Building2 size={25} className="text-lime-400" />
          )}
        </div>

        <span className="text-xs text-lime-400 bg-lime-400/10 border border-lime-400/20 px-3 py-1.5 rounded-full">
          Support available
        </span>
      </div>

      <h3 className="mt-7 text-lg font-semibold group-hover:text-lime-300 transition">
        {organization.name}
      </h3>

      <p className="mt-3 text-sm text-gray-400 leading-relaxed min-h-[48px] line-clamp-2">
        {organization.description ||
          "Visit this organization's support portal to get assistance."}
      </p>

      <div className="mt-7 pt-5 border-t border-white/10">
        <Link
          to={`/support/${organization.slug}`}
          className="flex items-center justify-between text-sm font-semibold text-lime-400 hover:text-lime-300 transition"
        >
          Visit support portal
          <ArrowRight
            size={17}
            className="group-hover:translate-x-1 transition"
          />
        </Link>
      </div>
    </div>
  );
}
