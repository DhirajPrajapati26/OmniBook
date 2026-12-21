
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Leaf,
  Search,
  Tag,
  Sparkles,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import api from "../api/axios";

const categoryIdOf = (service) =>
  service?.categoryId?._id ||
  service?.categoryId ||
  service?.category?._id ||
  service?.category ||
  "";

export default function Services() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check authenticated user
  useEffect(() => {
    let alive = true;

    const checkAuth = async () => {
      try {
        const response = await api.get("/auth/me", {
          headers: {
            "Cache-Control": "no-cache",
          },
        });

        if (alive) {
          setUser(response.data?.user || null);
        }
      } catch (err) {
        if (alive) {
          setUser(null);
        }
      } finally {
        if (alive) {
          setAuthLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      alive = false;
    };
  }, []);

  // Load services and categories
  useEffect(() => {
    let alive = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [serviceResult, categoryResult] = await Promise.all([
          api.get("/services/active"),
          api.get("/categories/active").catch(() => ({
            data: { categories: [] },
          })),
        ]);

        if (!alive) return;

        setServices(serviceResult.data.services || []);

        setCategories(
          categoryResult.data.categories ||
          categoryResult.data.category ||
          []
        );
      } catch (err) {
        if (alive) {
          setError(
            err.response?.data?.message ||
              "We couldn't load the service list. Please try again."
          );
        }
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      alive = false;
    };
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");

      setUser(null);
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const isAdmin = user?.role?.toLowerCase() === "admin";

  const visibleServices = useMemo(() => {
    return services.filter((service) => {
      const matchesCategory =
        selectedCategory === "all" ||
        String(categoryIdOf(service)) === String(selectedCategory);

      const term = search.trim().toLowerCase();

      const matchesSearch =
        !term ||
        `${service.name || ""} ${service.description || ""}`
          .toLowerCase()
          .includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [services, selectedCategory, search]);

  return (
    <div className="min-h-screen bg-[#f7f6f0] text-[#263a31]">
      <header className="border-b border-[#e8e6dc] bg-[#fbfaf5]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#214e41] text-white">
              <CalendarDays size={20} />
            </span>

            <span className="text-xl font-bold tracking-tight text-[#214e41]">
              OmniBook<span className="text-[#91a184]">.</span>
            </span>
          </Link>

          <nav className="flex items-center gap-2 text-sm font-semibold">
            <Link
              to="/ai-assistant"
              className="hidden rounded-xl px-3 py-2 text-[#526157] hover:bg-[#edf1e9] sm:block"
            >
              Ask the assistant
            </Link>

            {!authLoading && (
              <>
                {user ? (
                  <>
                    {isAdmin ? (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-[#526157] hover:bg-[#edf1e9]"
                      >
                        <LayoutDashboard size={16} />
                        <span>Dashboard</span>
                      </Link>
                    ) : (
                      <Link
                        to="/appointments"
                        className="rounded-xl px-3 py-2 text-[#526157] hover:bg-[#edf1e9]"
                      >
                        My appointments
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 rounded-xl bg-[#214e41] px-4 py-2.5 text-white hover:bg-[#173b30]"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="rounded-xl px-3 py-2 text-[#526157] hover:bg-[#edf1e9]"
                    >
                      Sign in
                    </Link>

                    <Link
                      to="/signup"
                      className="rounded-xl bg-[#214e41] px-4 py-2.5 text-white hover:bg-[#173b30]"
                    >
                      Sign up
                    </Link>
                  </>
                )}
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#dce4d7] bg-[#edf2e9] px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-[#426b55]">
              <Leaf size={13} /> A considered way to book
            </p>

            <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-[#214e41] sm:text-5xl">
              Find a service that fits your day.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-[#778078]">
              Browse by category, compare the details, and choose a time that
              works. No endless back-and-forth required.
            </p>
          </div>

          <div className="rounded-[1.5rem] border border-[#e5e4d9] bg-[#fffefa] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#214e41]">
              <Sparkles size={17} /> Prefer a conversation?
            </div>

            <p className="mt-2 text-sm leading-6 text-[#7a837a]">
              Tell our assistant what you need in your own words and it can
              guide you through booking.
            </p>

            <Link
              to="/ai-assistant"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#214e41] underline decoration-[#b8c9b2] underline-offset-4"
            >
              Talk to the AI assistant <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-y border-[#e6e5da] py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedCategory === "all"
                  ? "bg-[#214e41] text-white"
                  : "border border-[#dfe4db] bg-[#fffefa] text-[#536257] hover:border-[#aebfa8]"
              }`}
            >
              Everything
            </button>

            {categories.map((category) => (
              <button
                key={category._id}
                type="button"
                onClick={() => setSelectedCategory(category._id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedCategory === category._id
                    ? "bg-[#214e41] text-white"
                    : "border border-[#dfe4db] bg-[#fffefa] text-[#536257] hover:border-[#aebfa8]"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <label className="relative block w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8b958a]"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search services…"
              className="w-full rounded-xl border border-[#dedfd5] bg-[#fffefa] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#78977b] focus:ring-4 focus:ring-[#e8eee5]"
            />
          </label>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-[#778078]">
            Gathering the available services…
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
          >
            {error}
          </div>
        ) : visibleServices.length === 0 ? (
          <div className="mt-8 rounded-[1.5rem] border border-dashed border-[#d9dfd6] bg-[#fffefa] p-12 text-center">
            <Tag size={30} className="mx-auto text-[#829579]" />

            <h2 className="mt-4 text-lg font-semibold text-[#263a31]">
              {services.length
                ? "Nothing matches that search"
                : "The catalogue is being prepared"}
            </h2>

            <p className="mt-2 text-sm text-[#778078]">
              {services.length
                ? "Try another search or category."
                : "There are no active services available just yet. Please check back soon."}
            </p>

            {services.length > 0 && (
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                }}
                className="mt-4 text-sm font-semibold text-[#214e41] underline underline-offset-4"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleServices.map((service, index) => {
              const category = categories.find(
                (item) =>
                  String(item._id) === String(categoryIdOf(service))
              );

              return (
                <article
                  key={service._id}
                  className="group flex min-h-[285px] flex-col rounded-[1.6rem] border border-[#e5e4d9] bg-[#fffefa] p-6 transition duration-200 hover:-translate-y-1 hover:border-[#cbd8c7] hover:shadow-[0_18px_42px_rgba(33,78,65,.08)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[.15em] text-[#8a987f]">
                      {category?.name || "Available service"}
                    </span>

                    <span className="text-xs tabular-nums text-[#a1a79d]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h2 className="mt-7 text-xl font-semibold tracking-tight text-[#263a31]">
                    {service.name}
                  </h2>

                  <p className="mt-2 flex-1 text-sm leading-6 text-[#778078]">
                    {service.description ||
                      "A straightforward appointment, arranged around your schedule."}
                  </p>

                  <div className="mt-6 flex items-end justify-between border-t border-[#eeeee6] pt-4">
                    <div className="flex items-center gap-1.5 text-sm text-[#778078]">
                      <Clock3 size={15} />
                      {service.duration} min
                    </div>

                    <div className="text-lg font-semibold text-[#214e41]">
                      ₹{Number(service.price || 0).toLocaleString("en-IN")}
                    </div>
                  </div>

                  <Link
                    to={`/book/${service._id}`}
                    className="mt-5 flex items-center justify-between rounded-xl bg-[#214e41] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#173b30]"
                  >
                    <span>Choose a time</span>
                    <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="mt-14 border-t border-[#e6e5da] px-5 py-7 text-center text-xs tracking-wide text-[#899187]">
        OmniBook · Appointments made a little more human.
      </footer>
    </div>
  );
}
