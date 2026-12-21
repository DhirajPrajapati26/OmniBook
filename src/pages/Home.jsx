// import { useEffect, useRef, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   CalendarDays,
//   Clock,
//   ArrowRight,
//   LogOut,
//   UserRound,
//   CheckCircle2,
//   MoveUpRight,
//   Menu,
//   X,
//   Search,
//   UserCheck,
//   CalendarCheck2,
//   MessageSquareHeart,
//   Stethoscope,
//   Sparkles,
//   HeartHandshake,
//   ShieldCheck,
//   SlidersHorizontal,
// } from "lucide-react";
// import api from "../api/axios";

// /**
//  * Reusable scroll-reveal wrapper using native IntersectionObserver.
//  * Adds graceful editorial entrance motion without external animation libraries.
//  */
// function Reveal({
//   children,
//   className = "",
//   delay = 0,
//   direction = "up",
// }) {
//   const ref = useRef(null);
//   const [visible, setVisible] = useState(false);

//   useEffect(() => {
//     const node = ref.current;
//     if (!node) return;

//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setVisible(true);
//           observer.unobserve(entry.target);
//         }
//       },
//       { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
//     );

//     observer.observe(node);
//     return () => observer.disconnect();
//   }, []);

//   const hiddenTransforms = {
//     up: "translate-y-7 opacity-0",
//     down: "-translate-y-7 opacity-0",
//     left: "translate-x-7 opacity-0",
//     right: "-translate-x-7 opacity-0",
//     scale: "scale-[0.97] opacity-0",
//     none: "opacity-0",
//   };

//   return (
//     <div
//       ref={ref}
//       style={{ transitionDelay: `${delay}ms` }}
//       className={`transform-gpu transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
//         visible
//           ? "translate-x-0 translate-y-0 scale-100 opacity-100"
//           : hiddenTransforms[direction] || hiddenTransforms.up
//       } ${className}`}
//     >
//       {children}
//     </div>
//   );
// }

// function Home() {
//   const navigate = useNavigate();

//   // Auth state
//   const [user, setUser] = useState(null);
//   const [authChecked, setAuthChecked] = useState(false);
//   const [loggingOut, setLoggingOut] = useState(false);
//   const [menuOpen, setMenuOpen] = useState(false);

//   // Dynamic catalog state
//   const [categories, setCategories] = useState([]);
//   const [services, setServices] = useState([]);
//   const [catalogLoading, setCatalogLoading] = useState(true);
//   const [catalogError, setCatalogError] = useState(false);

//   // Subtle scroll-linked header & hero motion state
//   const [scrolled, setScrolled] = useState(false);
//   const [heroMounted, setHeroMounted] = useState(false);

//   useEffect(() => {
//     const timer = requestAnimationFrame(() => setHeroMounted(true));
//     const onScroll = () => setScrolled(window.scrollY > 18);
//     window.addEventListener("scroll", onScroll, { passive: true });
//     return () => {
//       cancelAnimationFrame(timer);
//       window.removeEventListener("scroll", onScroll);
//     };
//   }, []);

//   useEffect(() => {
//     let active = true;

//     const checkAuth = async () => {
//       try {
//         const response = await api.get("/auth/me");
//         const data = response.data;
//         if (active) {
//           setUser(data.user ?? data.data?.user ?? data);
//         }
//       } catch {
//         if (active) setUser(null);
//       } finally {
//         if (active) setAuthChecked(true);
//       }
//     };

//     const fetchCatalog = async () => {
//       try {
//         setCatalogLoading(true);
//         setCatalogError(false);

//         const [catRes, srvRes] = await Promise.allSettled([
//           api.get("/categories"),
//           api.get("/services"),
//         ]);

//         if (!active) return;

//         if (catRes.status === "fulfilled") {
//           const rawCats =
//             catRes.value.data?.categories ??
//             catRes.value.data?.data ??
//             catRes.value.data ??
//             [];
//           const list = Array.isArray(rawCats) ? rawCats : [];
//           setCategories(list.filter((c) => c.isActive !== false));
//         }

//         if (srvRes.status === "fulfilled") {
//           const rawSrvs =
//             srvRes.value.data?.services ??
//             srvRes.value.data?.data ??
//             srvRes.value.data ??
//             [];
//           const list = Array.isArray(rawSrvs) ? rawSrvs : [];
//           setServices(list.filter((s) => s.isActive !== false));
//         }

//         if (catRes.status === "rejected" && srvRes.status === "rejected") {
//           setCatalogError(true);
//         }
//       } catch {
//         if (active) setCatalogError(true);
//       } finally {
//         if (active) setCatalogLoading(false);
//       }
//     };

//     checkAuth();
//     fetchCatalog();

//     return () => {
//       active = false;
//     };
//   }, []);

//   const handleLogout = async () => {
//     try {
//       setLoggingOut(true);
//       await api.post("/auth/logout");
//       setUser(null);
//       setMenuOpen(false);
//       navigate("/");
//     } catch (error) {
//       console.error("Logout failed:", error);
//       alert("Unable to log out. Please try again.");
//     } finally {
//       setLoggingOut(false);
//     }
//   };

//   const isAdmin = user?.role?.toLowerCase() === "admin";
//   const closeMenu = () => setMenuOpen(false);

//   const featuredServices = services.slice(0, 4);

//   const formatPrice = (price) => {
//     if (price === undefined || price === null) return null;
//     if (Number(price) === 0) return "Complimentary";
//     return `₹${Number(price).toLocaleString("en-IN")}`;
//   };

//   const formatDuration = (mins) => {
//     if (!mins) return null;
//     if (mins < 60) return `${mins} min`;
//     const h = Math.floor(mins / 60);
//     const m = mins % 60;
//     return m ? `${h} hr ${m} min` : `${h} hr`;
//   };

//   const getCategoryName = (service) => {
//     if (!service.category) return "General Care";
//     if (typeof service.category === "object") {
//       return service.category.name || "General Care";
//     }
//     const matched = categories.find(
//       (c) => c._id === service.category || c.id === service.category
//     );
//     return matched?.name || "Care & Wellness";
//   };

//   return (
//     <div className="min-h-screen overflow-x-clip bg-[#f9f7f2] text-[#172b24] selection:bg-[#23473a] selection:text-[#f9f7f2]">
//       {/* Scoped keyframes for gentle organic float */}
//       <style>{`
//         @keyframes gentleFloat {
//           0%, 100% { transform: translateY(0px); }
//           50% { transform: translateY(-6px); }
//         }
//         .animate-gentle-float {
//           animation: gentleFloat 6s ease-in-out infinite;
//         }
//         @media (prefers-reduced-motion: reduce) {
//           .animate-gentle-float {
//             animation: none;
//           }
//         }
//       `}</style>

//       {/* Top Editorial Navigation */}
//       <header
//         className={`sticky top-0 z-30 border-b transition-all duration-300 ${
//           scrolled
//             ? "border-[#172b24]/15 bg-[#f9f7f2]/95 py-3.5 shadow-[0_4px_24px_-12px_rgba(23,43,36,0.12)] backdrop-blur-md"
//             : "border-[#172b24]/10 bg-[#f9f7f2]/90 py-5 backdrop-blur-sm"
//         }`}
//       >
//         <nav
//           aria-label="Primary navigation"
//           className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-12"
//         >
//           <Link
//             to="/"
//             onClick={closeMenu}
//             className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#23473a]"
//           >
//             <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#172b24]/20 bg-[#23473a] text-[#f9f7f2] transition-transform duration-300 ease-out group-hover:rotate-[-6deg] group-hover:scale-105">
//               <CalendarDays size={19} strokeWidth={1.75} />
//             </span>
//             <span className="font-serif text-2xl tracking-tight text-[#172b24]">
//               Omni
//               <span className="italic text-[#5c7869] transition-colors duration-300 group-hover:text-[#23473a]">
//                 Book
//               </span>
//             </span>
//           </Link>

//           {/* Desktop Navigation */}
//           <div className="hidden items-center gap-9 md:flex">
//             <Link
//               to="/services"
//               className="relative py-1 text-sm font-medium text-[#465951] transition-colors duration-200 hover:text-[#172b24] after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#23473a] after:transition-all after:duration-300 hover:after:w-full"
//             >
//               Services
//             </Link>

//             <Link
//               to="/ai-assistant"
//               className="relative py-1 text-sm font-medium text-[#465951] transition-colors duration-200 hover:text-[#172b24] after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#23473a] after:transition-all after:duration-300 hover:after:w-full"
//             >
//               Booking Assistant
//             </Link>

//             <span className="h-4 w-px bg-[#172b24]/15" aria-hidden="true" />

//             {!authChecked && (
//               <span className="text-xs tracking-wide text-[#72857c]">
//                 Verifying session...
//               </span>
//             )}

//             {authChecked && user && (
//               <div className="flex items-center gap-5">
//                 <Link
//                   to={isAdmin ? "/admin" : "/appointments"}
//                   className="text-sm font-medium text-[#172b24] underline decoration-[#172b24]/30 underline-offset-4 transition-all duration-200 hover:decoration-[#172b24]"
//                 >
//                   {isAdmin ? "Admin Dashboard" : "My Appointments"}
//                 </Link>

//                 <button
//                   type="button"
//                   onClick={handleLogout}
//                   disabled={loggingOut}
//                   className="group inline-flex items-center gap-2 rounded-full border border-[#172b24]/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#172b24] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#172b24] hover:text-[#f9f7f2] active:translate-y-0 disabled:opacity-50"
//                 >
//                   <LogOut
//                     size={14}
//                     className="transition-transform duration-300 group-hover:-translate-x-0.5"
//                   />
//                   {loggingOut ? "Signing out..." : "Logout"}
//                 </button>
//               </div>
//             )}

//             {authChecked && !user && (
//               <div className="flex items-center gap-5">
//                 <Link
//                   to="/login"
//                   className="text-sm font-medium text-[#172b24] transition-colors duration-200 hover:text-[#5c7869]"
//                 >
//                   Sign in
//                 </Link>

//                 <Link
//                   to="/signup"
//                   className="inline-flex items-center gap-2 rounded-full bg-[#23473a] px-5 py-2.5 text-sm font-medium text-[#f9f7f2] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#172b24] hover:shadow-md hover:shadow-[#172b24]/15 active:translate-y-0"
//                 >
//                   Sign up
//                 </Link>
//               </div>
//             )}
//           </div>

//           {/* Mobile Menu Toggle */}
//           <button
//             type="button"
//             onClick={() => setMenuOpen(!menuOpen)}
//             aria-expanded={menuOpen}
//             aria-label={
//               menuOpen ? "Close navigation menu" : "Open navigation menu"
//             }
//             className="flex h-10 w-10 items-center justify-center rounded-full border border-[#172b24]/15 text-[#172b24] transition-transform duration-200 active:scale-95 md:hidden"
//           >
//             {menuOpen ? <X size={20} /> : <Menu size={20} />}
//           </button>
//         </nav>

//         {/* Smooth Mobile Drawer */}
//         <div
//           className={`grid transition-all duration-300 ease-out md:hidden ${
//             menuOpen
//               ? "grid-rows-[1fr] border-t border-[#172b24]/10 opacity-100"
//               : "grid-rows-[0fr] opacity-0"
//           }`}
//         >
//           <div className="overflow-hidden bg-[#f9f7f2]">
//             <div className="flex flex-col space-y-4 px-6 py-6">
//               <Link
//                 to="/services"
//                 onClick={closeMenu}
//                 className="text-base font-medium text-[#172b24] transition-transform duration-200 hover:translate-x-1"
//               >
//                 Explore Services
//               </Link>
//               <Link
//                 to="/ai-assistant"
//                 onClick={closeMenu}
//                 className="text-base font-medium text-[#172b24] transition-transform duration-200 hover:translate-x-1"
//               >
//                 Booking Assistant
//               </Link>

//               <div className="border-t border-[#172b24]/10 pt-4">
//                 {!authChecked && (
//                   <p className="text-sm text-[#72857c]">Verifying session...</p>
//                 )}

//                 {authChecked && user && (
//                   <div className="flex flex-col space-y-3">
//                     <Link
//                       to={isAdmin ? "/admin" : "/appointments"}
//                       onClick={closeMenu}
//                       className="text-base font-semibold text-[#23473a]"
//                     >
//                       {isAdmin ? "Admin Dashboard" : "My Appointments"}
//                     </Link>

//                     <button
//                       type="button"
//                       onClick={handleLogout}
//                       disabled={loggingOut}
//                       className="inline-flex w-fit items-center gap-2 rounded-full border border-[#172b24]/20 px-4 py-2 text-sm font-medium text-[#8a3b2c]"
//                     >
//                       <LogOut size={15} />
//                       {loggingOut ? "Signing out..." : "Logout"}
//                     </button>
//                   </div>
//                 )}

//                 {authChecked && !user && (
//                   <div className="grid grid-cols-2 gap-3 pt-1">
//                     <Link
//                       to="/login"
//                       onClick={closeMenu}
//                       className="rounded-full border border-[#172b24]/20 py-2.5 text-center text-sm font-medium text-[#172b24]"
//                     >
//                       Sign in
//                     </Link>
//                     <Link
//                       to="/signup"
//                       onClick={closeMenu}
//                       className="rounded-full bg-[#23473a] py-2.5 text-center text-sm font-medium text-[#f9f7f2]"
//                     >
//                       Sign up
//                     </Link>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </header>

//       <main>
//         {/* 1. Asymmetric Editorial Hero Section with Staggered Entrance */}
//         <section className="mx-auto max-w-7xl px-6 pb-20 pt-12 sm:pt-16 lg:px-12 lg:pb-28 lg:pt-20">
//           <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
//             {/* Left Editorial Copy Column (7 cols) */}
//             <div className="lg:col-span-7 lg:pt-6">
//               <div
//                 className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#5c7869] transition-all duration-700 ease-out ${
//                   heroMounted
//                     ? "translate-y-0 opacity-100"
//                     : "translate-y-4 opacity-0"
//                 }`}
//               >
//                 <span
//                   className={`h-px bg-[#5c7869] transition-all duration-1000 ease-out ${
//                     heroMounted ? "w-8" : "w-0"
//                   }`}
//                 />
//                 Thoughtful Scheduling for Care &amp; Wellbeing
//               </div>

//               <h1
//                 style={{ transitionDelay: "100ms" }}
//                 className={`mt-7 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#172b24] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-6xl lg:text-[4.25rem] ${
//                   heroMounted
//                     ? "translate-y-0 opacity-100"
//                     : "translate-y-6 opacity-0"
//                 }`}
//               >
//                 Good care starts with a{" "}
//                 <span className="italic text-[#4e6e5d]">
//                   better appointment.
//                 </span>
//               </h1>

//               <p
//                 style={{ transitionDelay: "200ms" }}
//                 className={`mt-7 max-w-xl text-base leading-relaxed text-[#4f635b] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-lg sm:leading-8 ${
//                   heroMounted
//                     ? "translate-y-0 opacity-100"
//                     : "translate-y-6 opacity-0"
//                 }`}
//               >
//                 From everyday consultations to personal care, find the right
//                 professional and a time that works for you.
//               </p>

//               {/* Dual CTAs with tactile magnetic-style arrow transitions */}
//               <div
//                 style={{ transitionDelay: "300ms" }}
//                 className={`mt-9 flex flex-wrap items-center gap-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
//                   heroMounted
//                     ? "translate-y-0 opacity-100"
//                     : "translate-y-6 opacity-0"
//                 }`}
//               >
//                 <Link
//                   to="/services"
//                   className="group inline-flex items-center gap-3 rounded-full bg-[#23473a] px-7 py-4 text-sm font-medium text-[#f9f7f2] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#172b24] hover:shadow-lg hover:shadow-[#172b24]/15 active:translate-y-0"
//                 >
//                   Explore Services
//                   <ArrowRight
//                     size={16}
//                     className="transition-transform duration-300 group-hover:translate-x-1"
//                   />
//                 </Link>

//                 <Link
//                   to="/ai-assistant"
//                   className="group inline-flex items-center gap-2.5 rounded-full border border-[#172b24]/25 bg-transparent px-7 py-4 text-sm font-medium text-[#172b24] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#172b24] hover:bg-[#172b24]/5 active:translate-y-0"
//                 >
//                   <MessageSquareHeart
//                     size={16}
//                     className="text-[#4e6e5d] transition-transform duration-300 group-hover:scale-110"
//                   />
//                   Talk to Our Assistant
//                 </Link>
//               </div>

//               {/* Authenticated Personal Greeting Strip */}
//               {authChecked && user && (
//                 <div className="mt-10 flex max-w-md items-center justify-between border-y border-[#172b24]/15 py-4 transition-all duration-500">
//                   <div className="flex items-center gap-3">
//                     <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6ebe4] text-[#23473a]">
//                       <UserRound size={17} />
//                     </span>
//                     <div>
//                       <p className="text-xs uppercase tracking-wider text-[#6e8279]">
//                         Signed in
//                       </p>
//                       <p className="text-sm font-medium text-[#172b24]">
//                         Welcome back{user.name ? `, ${user.name}` : ""}
//                       </p>
//                     </div>
//                   </div>

//                   <Link
//                     to={isAdmin ? "/admin" : "/appointments"}
//                     className="group inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#23473a] hover:underline"
//                   >
//                     {isAdmin ? "Dashboard" : "Schedule"}
//                     <MoveUpRight
//                       size={14}
//                       className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
//                     />
//                   </Link>
//                 </div>
//               )}

//               {/* Subtle Editorial Footnote */}
//               <div
//                 style={{ transitionDelay: "420ms" }}
//                 className={`mt-12 grid max-w-lg grid-cols-2 gap-6 border-t border-[#172b24]/10 pt-6 transition-all duration-700 ease-out ${
//                   heroMounted
//                     ? "translate-y-0 opacity-100"
//                     : "translate-y-5 opacity-0"
//                 }`}
//               >
//                 <div>
//                   <p className="font-serif text-lg text-[#172b24]">
//                     Direct booking
//                   </p>
//                   <p className="mt-1 text-xs leading-relaxed text-[#647870]">
//                     Browse verified services with transparent durations and
//                     upfront pricing.
//                   </p>
//                 </div>
//                 <div>
//                   <p className="font-serif text-lg text-[#172b24]">
//                     Guided help
//                   </p>
//                   <p className="mt-1 text-xs leading-relaxed text-[#647870]">
//                     Describe what you need in plain words to find the right
//                     specialist.
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Right Asymmetric Image + Floating Availability Note (5 cols) */}
//             <div
//               style={{ transitionDelay: "180ms" }}
//               className={`relative transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] lg:col-span-5 ${
//                 heroMounted
//                   ? "translate-y-0 scale-100 opacity-100"
//                   : "translate-y-8 scale-[0.98] opacity-0"
//               }`}
//             >
//               <div className="group relative overflow-hidden rounded-t-[10rem] rounded-b-3xl border border-[#172b24]/10 bg-[#e8ece5]">
//                 <img
//                   src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=80"
//                   alt="Calm consultation space with natural light and attentive care"
//                   className="h-[460px] w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03] sm:h-[540px]"
//                 />
//               </div>

//               {/* Integrated Floating Appointment Detail Note with organic gentle float */}
//               <div className="animate-gentle-float relative -mt-12 ml-4 mr-4 rounded-2xl border border-[#172b24]/12 bg-[#f9f7f2]/95 p-5 shadow-[0_12px_32px_-12px_rgba(23,43,36,0.14)] backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1 sm:-left-10 sm:ml-0 sm:mr-14 sm:p-6">
//                 <div className="flex items-start justify-between gap-4">
//                   <div>
//                     <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4e6e5d]">
//                       <span className="relative flex h-2 w-2">
//                         <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4e6e5d] opacity-60" />
//                         <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4e6e5d]" />
//                       </span>
//                       Real-time schedule view
//                     </span>
//                     <p className="mt-1.5 font-serif text-lg text-[#172b24]">
//                       Morning &amp; afternoon sessions open
//                     </p>
//                     <p className="mt-1 text-xs leading-relaxed text-[#5c7068]">
//                       Select your practitioner, pick an open slot, and receive
//                       instant confirmation.
//                     </p>
//                   </div>

//                   <Link
//                     to="/services"
//                     aria-label="Browse open appointment times"
//                     className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#172b24]/15 text-[#172b24] transition-all duration-300 hover:rotate-12 hover:bg-[#23473a] hover:text-[#f9f7f2]"
//                   >
//                     <MoveUpRight size={17} />
//                   </Link>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* 2. Dynamic Categories Section */}
//         <section className="border-y border-[#172b24]/10 bg-[#f2efe8] py-20 lg:py-24">
//           <div className="mx-auto max-w-7xl px-6 lg:px-12">
//             <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
//               <div className="max-w-xl">
//                 <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5c7869]">
//                   Departments &amp; Specialties
//                 </p>
//                 <h2 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#172b24] sm:text-4xl">
//                   Explore by area of care
//                 </h2>
//               </div>

//               <Link
//                 to="/services"
//                 className="group inline-flex items-center gap-2 text-sm font-medium text-[#23473a] underline decoration-[#23473a]/30 underline-offset-4 transition hover:decoration-[#23473a]"
//               >
//                 View all services
//                 <ArrowRight
//                   size={15}
//                   className="transition-transform duration-300 group-hover:translate-x-1"
//                 />
//               </Link>
//             </Reveal>

//             {catalogLoading ? (
//               <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
//                 {[1, 2, 3].map((item) => (
//                   <div
//                     key={item}
//                     className="h-48 animate-pulse rounded-2xl border border-[#172b24]/10 bg-[#f9f7f2]"
//                   />
//                 ))}
//               </div>
//             ) : catalogError ? (
//               <Reveal className="mt-12 rounded-2xl border border-[#172b24]/15 bg-[#f9f7f2] p-8">
//                 <p className="font-serif text-xl text-[#172b24]">
//                   Unable to load categories right now.
//                 </p>
//                 <p className="mt-2 text-sm text-[#5c7068]">
//                   You can still browse our complete directory directly on the
//                   services page.
//                 </p>
//                 <Link
//                   to="/services"
//                   className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#23473a] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#f9f7f2] transition hover:bg-[#172b24]"
//                 >
//                   Open Services Directory
//                 </Link>
//               </Reveal>
//             ) : categories.length === 0 ? (
//               <Reveal className="mt-12 rounded-2xl border border-[#172b24]/15 bg-[#f9f7f2] p-8">
//                 <p className="font-serif text-xl text-[#172b24]">
//                   Categories are being updated.
//                 </p>
//                 <p className="mt-2 text-sm text-[#5c7068]">
//                   Explore all currently available appointments in our services
//                   catalog.
//                 </p>
//               </Reveal>
//             ) : (
//               <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
//                 {categories.map((category, idx) => {
//                   const categoryId = category._id || category.id;
//                   const themes = [
//                     {
//                       bg: "bg-[#f9f7f2]",
//                       accent: "bg-[#e3ebe3] text-[#23473a]",
//                       icon: <Stethoscope size={20} strokeWidth={1.6} />,
//                     },
//                     {
//                       bg: "bg-[#f6f2ea]",
//                       accent: "bg-[#ebe1d1] text-[#6a4c2e]",
//                       icon: <Sparkles size={20} strokeWidth={1.6} />,
//                     },
//                     {
//                       bg: "bg-[#f4f6f4]",
//                       accent: "bg-[#dde5e0] text-[#244038]",
//                       icon: <HeartHandshake size={20} strokeWidth={1.6} />,
//                     },
//                   ];
//                   const theme = themes[idx % themes.length];

//                   return (
//                     <Reveal
//                       key={categoryId || category.name}
//                       delay={idx * 90}
//                       className="h-full"
//                     >
//                       <Link
//                         to={`/services?category=${encodeURIComponent(
//                           categoryId || category.name
//                         )}`}
//                         className={`group flex h-full flex-col justify-between rounded-2xl border border-[#172b24]/12 ${theme.bg} p-7 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#172b24]/30 hover:bg-white hover:shadow-[0_18px_40px_-18px_rgba(23,43,36,0.14)]`}
//                       >
//                         <div>
//                           <div className="flex items-center justify-between">
//                             <span
//                               className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-500 ease-out group-hover:scale-110 ${theme.accent}`}
//                             >
//                               {theme.icon}
//                             </span>

//                             <span className="font-serif text-sm italic text-[#7b8e85] transition-colors duration-300 group-hover:text-[#23473a]">
//                               0{idx + 1}
//                             </span>
//                           </div>

//                           <h3 className="mt-7 font-serif text-2xl text-[#172b24] transition-transform duration-300 group-hover:translate-x-0.5">
//                             {category.name}
//                           </h3>

//                           <p className="mt-2.5 text-sm leading-relaxed text-[#586b63]">
//                             {category.description ||
//                               `Browse qualified professionals and tailored sessions in ${category.name}.`}
//                           </p>
//                         </div>

//                         <div className="mt-8 flex items-center justify-between border-t border-[#172b24]/10 pt-4 text-xs font-semibold uppercase tracking-wider text-[#23473a]">
//                           <span>Browse {category.name}</span>
//                           <ArrowRight
//                             size={15}
//                             className="transition-transform duration-300 group-hover:translate-x-1.5"
//                           />
//                         </div>
//                       </Link>
//                     </Reveal>
//                   );
//                 })}
//               </div>
//             )}
//           </div>
//         </section>

//         {/* 3. Editorial Services Discovery Section */}
//         <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
//           <div className="grid gap-12 lg:grid-cols-12">
//             {/* Sticky Editorial Intro Column */}
//             <div className="lg:col-span-4">
//               <Reveal className="lg:sticky lg:top-28">
//                 <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5c7869]">
//                   Selected Services
//                 </p>
//                 <h2 className="mt-3 font-serif text-3xl font-normal leading-tight text-[#172b24] sm:text-4xl">
//                   Care tailored to your routine.
//                 </h2>
//                 <p className="mt-4 text-sm leading-7 text-[#586b63]">
//                   Every listing clearly outlines session length, fee, and
//                   specialty—so you can book with complete clarity before you
//                   arrive.
//                 </p>

//                 <Link
//                   to="/services"
//                   className="group mt-7 inline-flex items-center gap-2 rounded-full border border-[#172b24]/25 px-6 py-3 text-sm font-medium text-[#172b24] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#23473a] hover:text-[#f9f7f2]"
//                 >
//                   Explore full menu
//                   <MoveUpRight
//                     size={15}
//                     className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
//                   />
//                 </Link>
//               </Reveal>
//             </div>

//             {/* Service List / Editorial Rows with Sliding Hover Accent */}
//             <div className="lg:col-span-8">
//               {catalogLoading ? (
//                 <div className="space-y-4">
//                   {[1, 2, 3].map((n) => (
//                     <div
//                       key={n}
//                       className="h-36 animate-pulse rounded-2xl border border-[#172b24]/10 bg-[#f2efe8]"
//                     />
//                   ))}
//                 </div>
//               ) : featuredServices.length === 0 ? (
//                 <Reveal className="rounded-2xl border border-[#172b24]/15 bg-[#f2efe8]/60 p-10">
//                   <p className="font-serif text-2xl text-[#172b24]">
//                     No featured services listed yet.
//                   </p>
//                   <p className="mt-2 text-sm text-[#586b63]">
//                     Visit the services page to check newly published schedules
//                     and practitioners.
//                   </p>
//                   <Link
//                     to="/services"
//                     className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#23473a] px-6 py-3 text-sm font-medium text-[#f9f7f2]"
//                   >
//                     Go to Services
//                   </Link>
//                 </Reveal>
//               ) : (
//                 <div className="divide-y divide-[#172b24]/12 border-y border-[#172b24]/12">
//                   {featuredServices.map((service, idx) => {
//                     const serviceId = service._id || service.id;
//                     const priceLabel = formatPrice(service.price);
//                     const durationLabel = formatDuration(service.duration);
//                     const categoryLabel = getCategoryName(service);

//                     return (
//                       <Reveal
//                         key={serviceId || service.name}
//                         delay={idx * 80}
//                       >
//                         <article className="group relative py-7 transition-all duration-300 first:pt-6 last:pb-6 sm:px-5 hover:bg-[#f2efe8]/70">
//                           {/* Subtle left editorial indicator bar on hover */}
//                           <span
//                             aria-hidden="true"
//                             className="absolute bottom-4 left-0 top-4 w-0.5 origin-center scale-y-0 bg-[#23473a] transition-transform duration-300 ease-out group-hover:scale-y-100"
//                           />

//                           <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
//                             <div className="max-w-xl transition-transform duration-300 ease-out group-hover:translate-x-1.5">
//                               <div className="flex flex-wrap items-center gap-3 text-xs">
//                                 <span className="rounded-full bg-[#e6ebe4] px-3 py-1 font-medium text-[#23473a] transition-colors duration-300 group-hover:bg-[#23473a] group-hover:text-[#f9f7f2]">
//                                   {categoryLabel}
//                                 </span>

//                                 {durationLabel && (
//                                   <span className="inline-flex items-center gap-1 text-[#5c7068]">
//                                     <Clock size={13} />
//                                     {durationLabel}
//                                   </span>
//                                 )}
//                               </div>

//                               <h3 className="mt-3 font-serif text-2xl text-[#172b24] transition-colors group-hover:text-[#23473a]">
//                                 {service.name}
//                               </h3>

//                               {service.description && (
//                                 <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#586b63]">
//                                   {service.description}
//                                 </p>
//                               )}
//                             </div>

//                             <div className="flex shrink-0 items-center justify-between gap-6 border-t border-[#172b24]/10 pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
//                               {priceLabel && (
//                                 <p className="font-serif text-xl text-[#172b24]">
//                                   {priceLabel}
//                                 </p>
//                               )}

//                               <Link
//                                 to={
//                                   serviceId
//                                     ? `/services?service=${encodeURIComponent(
//                                         serviceId
//                                       )}`
//                                     : "/services"
//                                 }
//                                 className="inline-flex items-center gap-2 rounded-full bg-[#23473a] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#f9f7f2] transition-all duration-300 hover:bg-[#172b24] hover:shadow-md active:scale-95"
//                               >
//                                 Book
//                                 <ArrowRight
//                                   size={14}
//                                   className="transition-transform duration-300 group-hover:translate-x-0.5"
//                                 />
//                               </Link>
//                             </div>
//                           </div>
//                         </article>
//                       </Reveal>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           </div>
//         </section>

//         {/* 4. How It Works — Clean Three-Step Flow */}
//         <section className="border-t border-[#172b24]/10 bg-[#f2efe8]/70 py-20 lg:py-24">
//           <div className="mx-auto max-w-7xl px-6 lg:px-12">
//             <Reveal className="max-w-2xl">
//               <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5c7869]">
//                 How OmniBook Works
//               </p>
//               <h2 className="mt-3 font-serif text-3xl font-normal text-[#172b24] sm:text-4xl">
//                 Three calm steps from search to confirmation.
//               </h2>
//             </Reveal>

//             <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
//               <Reveal delay={0}>
//                 <div className="group border-t border-[#172b24]/20 pt-6 transition-colors duration-300 hover:border-[#23473a]">
//                   <div className="flex items-center justify-between">
//                     <span className="font-serif text-sm italic text-[#5c7869]">
//                       Step 01
//                     </span>
//                     <Search
//                       size={19}
//                       className="text-[#23473a] transition-transform duration-300 group-hover:scale-110"
//                       strokeWidth={1.75}
//                     />
//                   </div>
//                   <h3 className="mt-5 font-serif text-2xl text-[#172b24]">
//                     Find your service.
//                   </h3>
//                   <p className="mt-3 text-sm leading-relaxed text-[#586b63]">
//                     Browse by specialty or describe what you need to locate the
//                     right consultation or care session.
//                   </p>
//                 </div>
//               </Reveal>

//               <Reveal delay={110}>
//                 <div className="group border-t border-[#172b24]/20 pt-6 transition-colors duration-300 hover:border-[#23473a]">
//                   <div className="flex items-center justify-between">
//                     <span className="font-serif text-sm italic text-[#5c7869]">
//                       Step 02
//                     </span>
//                     <UserCheck
//                       size={19}
//                       className="text-[#23473a] transition-transform duration-300 group-hover:scale-110"
//                       strokeWidth={1.75}
//                     />
//                   </div>
//                   <h3 className="mt-5 font-serif text-2xl text-[#172b24]">
//                     Choose a professional and suitable time.
//                   </h3>
//                   <p className="mt-3 text-sm leading-relaxed text-[#586b63]">
//                     Review available practitioners and pick an open date and hour
//                     that fits naturally into your day.
//                   </p>
//                 </div>
//               </Reveal>

//               <Reveal delay={220}>
//                 <div className="group border-t border-[#172b24]/20 pt-6 transition-colors duration-300 hover:border-[#23473a]">
//                   <div className="flex items-center justify-between">
//                     <span className="font-serif text-sm italic text-[#5c7869]">
//                       Step 03
//                     </span>
//                     <CalendarCheck2
//                       size={19}
//                       className="text-[#23473a] transition-transform duration-300 group-hover:scale-110"
//                       strokeWidth={1.75}
//                     />
//                   </div>
//                   <h3 className="mt-5 font-serif text-2xl text-[#172b24]">
//                     Confirm your appointment.
//                   </h3>
//                   <p className="mt-3 text-sm leading-relaxed text-[#586b63]">
//                     Lock in your booking and manage upcoming visits anytime from
//                     your personal appointments dashboard.
//                   </p>
//                 </div>
//               </Reveal>
//             </div>
//           </div>
//         </section>

//         {/* 5. Personal Booking Assistant Feature (Warm, Human-Centered) */}
//         <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
//           <Reveal direction="scale">
//             <div className="overflow-hidden rounded-3xl border border-[#172b24]/12 bg-[#23473a] text-[#f9f7f2] shadow-[0_24px_60px_-24px_rgba(23,43,36,0.3)]">
//               <div className="grid items-center lg:grid-cols-12">
//                 <div className="p-8 sm:p-12 lg:col-span-7 lg:p-16">
//                   <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b9cfc2]">
//                     Personal Booking Companion
//                   </p>

//                   <h2 className="mt-4 font-serif text-3xl font-normal leading-tight sm:text-4xl lg:text-[2.65rem]">
//                     Not sure where to start? Just tell us what you need.
//                   </h2>

//                   <p className="mt-5 max-w-xl text-base leading-relaxed text-[#dce6df]">
//                     Share what you are looking for in your own words—whether it
//                     is a routine check-in, a specific treatment, or a narrow
//                     window in your week—and our assistant will guide you to
//                     matching services and open times.
//                   </p>

//                   <div className="mt-9 flex flex-wrap items-center gap-4">
//                     <Link
//                       to="/ai-assistant"
//                       className="group inline-flex items-center gap-2.5 rounded-full bg-[#f9f7f2] px-7 py-3.5 text-sm font-semibold text-[#172b24] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg active:translate-y-0"
//                     >
//                       Talk to Our Assistant
//                       <ArrowRight
//                         size={16}
//                         className="transition-transform duration-300 group-hover:translate-x-1"
//                       />
//                     </Link>
//                   </div>
//                 </div>

//                 {/* Editorial Prompt Examples Panel with Interactive Hover Shift */}
//                 <div className="border-t border-white/10 bg-[#1c3a2f] p-8 sm:p-12 lg:col-span-5 lg:border-l lg:border-t-0">
//                   <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#a7c2b3]">
//                     Example requests
//                   </p>

//                   <div className="mt-6 space-y-4">
//                     {[
//                       "“I need a general wellness consultation sometime this Friday morning.”",
//                       "“Which personal care sessions take under 45 minutes?”",
//                       "“Help me compare available practitioners for next week.”",
//                     ].map((promptText, index) => (
//                       <Link
//                         key={index}
//                         to="/ai-assistant"
//                         className="block rounded-2xl border border-white/10 bg-[#23473a]/70 p-4 transition-all duration-300 hover:translate-x-1.5 hover:border-white/25 hover:bg-[#23473a]"
//                       >
//                         <p className="font-serif text-base italic text-[#f9f7f2]">
//                           {promptText}
//                         </p>
//                       </Link>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </Reveal>
//         </section>

//         {/* 6. Trust & Care Philosophy (Grounded, No Fabricated Stats) */}
//         <section className="border-t border-[#172b24]/10 bg-[#f9f7f2] pb-24 pt-20 lg:px-12">
//           <div className="mx-auto max-w-7xl px-6 lg:px-0">
//             <div className="grid gap-12 lg:grid-cols-12">
//               <Reveal className="lg:col-span-5">
//                 <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5c7869]">
//                   Why OmniBook
//                 </p>
//                 <h2 className="mt-3 font-serif text-3xl font-normal leading-tight text-[#172b24] sm:text-4xl">
//                   Built around clarity, respect for your time, and real care.
//                 </h2>
//                 <p className="mt-4 text-sm leading-7 text-[#586b63]">
//                   Scheduling an appointment should feel as calm and organized as
//                   the visit itself.
//                 </p>
//               </Reveal>

//               <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
//                 {[
//                   {
//                     icon: CalendarDays,
//                     title: "Convenient appointment booking",
//                     body: "View open slots without phone tag and reserve your preferred time in a few clear steps.",
//                   },
//                   {
//                     icon: ShieldCheck,
//                     title: "Qualified service providers",
//                     body: "Every listed service connects you with dedicated professionals in their field.",
//                   },
//                   {
//                     icon: SlidersHorizontal,
//                     title: "Flexible provider schedules",
//                     body: "Compare availability across days and practitioners to find sessions that fit your commitments.",
//                   },
//                   {
//                     icon: CheckCircle2,
//                     title: "A simpler booking experience",
//                     body: "Keep all your upcoming appointments, details, and schedule changes in one organized place.",
//                   },
//                 ].map((item, idx) => {
//                   const IconComponent = item.icon;
//                   return (
//                     <Reveal key={item.title} delay={idx * 85}>
//                       <div className="group border-l border-[#172b24]/15 pl-5 transition-all duration-300 hover:border-[#23473a] hover:pl-6">
//                         <IconComponent
//                           size={20}
//                           className="text-[#23473a] transition-transform duration-300 group-hover:scale-110"
//                           strokeWidth={1.7}
//                         />
//                         <h3 className="mt-3 font-serif text-xl text-[#172b24]">
//                           {item.title}
//                         </h3>
//                         <p className="mt-2 text-sm leading-relaxed text-[#586b63]">
//                           {item.body}
//                         </p>
//                       </div>
//                     </Reveal>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>
//         </section>
//       </main>

//       {/* Editorial Footer */}
//       <footer className="border-t border-[#172b24]/12 bg-[#f2efe8] px-6 py-12 lg:px-12">
//         <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row sm:items-center">
//           <div>
//             <Link
//               to="/"
//               className="font-serif text-2xl tracking-tight text-[#172b24]"
//             >
//               Omni<span className="italic text-[#5c7869]">Book</span>
//             </Link>
//             <p className="mt-1.5 text-xs text-[#647870]">
//               Calm, personal scheduling for healthcare and everyday care.
//             </p>
//           </div>

//           <div className="flex flex-wrap items-center gap-6 text-sm text-[#465951]">
//             <Link
//               to="/services"
//               className="transition-colors hover:text-[#172b24]"
//             >
//               Services
//             </Link>
//             <Link
//               to="/ai-assistant"
//               className="transition-colors hover:text-[#172b24]"
//             >
//               Booking Assistant
//             </Link>
//             {authChecked && user ? (
//               <Link
//                 to={isAdmin ? "/admin" : "/appointments"}
//                 className="transition-colors hover:text-[#172b24]"
//               >
//                 {isAdmin ? "Admin Dashboard" : "My Appointments"}
//               </Link>
//             ) : (
//               <Link
//                 to="/login"
//                 className="transition-colors hover:text-[#172b24]"
//               >
//                 Sign in
//               </Link>
//             )}
//           </div>
//         </div>

//         <div className="mx-auto mt-8 max-w-7xl border-t border-[#172b24]/10 pt-6 text-xs text-[#72857c]">
//           © {new Date().getFullYear()} OmniBook. All rights reserved.
//         </div>
//       </footer>
//     </div>
//   );
// }

// export default Home;

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  ArrowRight,
  LogOut,
  UserRound,
  CheckCircle2,
  MoveUpRight,
  Menu,
  X,
  Search,
  UserCheck,
  CalendarCheck2,
  MessageSquareHeart,
  Stethoscope,
  Sparkles,
  HeartHandshake,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import api from "../api/axios";

/**
 * Scroll-reveal wrapper using native IntersectionObserver.
 * Respects prefers-reduced-motion automatically.
 */
function Reveal({ children, className = "", delay = 0, direction = "up" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hiddenTransforms = {
    up: "translate-y-7 opacity-0",
    down: "-translate-y-7 opacity-0",
    left: "translate-x-7 opacity-0",
    right: "-translate-x-7 opacity-0",
    scale: "scale-[0.97] opacity-0",
    none: "opacity-0",
  };

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transform-gpu transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible
          ? "translate-x-0 translate-y-0 scale-100 opacity-100"
          : hiddenTransforms[direction] || hiddenTransforms.up
      } ${className}`}
    >
      {children}
    </div>
  );
}

function Home() {
  const navigate = useNavigate();

  // Auth state
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Dynamic catalog state
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);

  // Scroll & mount motion state
  const [scrolled, setScrolled] = useState(false);
  const [heroMounted, setHeroMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setHeroMounted(true));
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const response = await api.get("/auth/me");
        const data = response.data;
        if (active) {
          setUser(data.user ?? data.data?.user ?? data);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setAuthChecked(true);
      }
    };

    const fetchCatalog = async () => {
      try {
        setCatalogLoading(true);
        setCatalogError(false);

        const [catRes, srvRes] = await Promise.allSettled([
          api.get("/categories"),
          api.get("/services"),
        ]);

        if (!active) return;

        if (catRes.status === "fulfilled") {
          const rawCats =
            catRes.value.data?.categories ??
            catRes.value.data?.data ??
            catRes.value.data ??
            [];
          const list = Array.isArray(rawCats) ? rawCats : [];
          setCategories(list.filter((c) => c.isActive !== false));
        }

        if (srvRes.status === "fulfilled") {
          const rawSrvs =
            srvRes.value.data?.services ??
            srvRes.value.data?.data ??
            srvRes.value.data ??
            [];
          const list = Array.isArray(rawSrvs) ? rawSrvs : [];
          setServices(list.filter((s) => s.isActive !== false));
        }

        if (catRes.status === "rejected" && srvRes.status === "rejected") {
          setCatalogError(true);
        }
      } catch {
        if (active) setCatalogError(true);
      } finally {
        if (active) setCatalogLoading(false);
      }
    };

    checkAuth();
    fetchCatalog();

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await api.post("/auth/logout");
      setUser(null);
      setMenuOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const isAdmin = user?.role?.toLowerCase() === "admin";
  const closeMenu = () => setMenuOpen(false);

  const featuredServices = services.slice(0, 4);

  const formatPrice = (price) => {
    if (price === undefined || price === null) return null;
    if (Number(price) === 0) return "Complimentary";
    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const formatDuration = (mins) => {
    if (!mins) return null;
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h} hr ${m} min` : `${h} hr`;
  };

  const getCategoryName = (service) => {
    if (!service.category) return "General Care";
    if (typeof service.category === "object") {
      return service.category.name || "General Care";
    }
    const matched = categories.find(
      (c) => c._id === service.category || c.id === service.category
    );
    return matched?.name || "Care & Wellness";
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#faf8f5] text-[#162a23] selection:bg-[#b85838] selection:text-white">
      <style>{`
        @keyframes gentleFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .animate-gentle-float {
          animation: gentleFloat 6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-gentle-float {
            animation: none;
          }
        }
      `}</style>

      {/* Navigation */}
      <header
        className={`sticky top-0 z-30 border-b transition-all duration-300 ${
          scrolled
            ? "border-[#162a23]/12 bg-[#faf8f5]/95 py-3.5 shadow-[0_6px_24px_-14px_rgba(22,42,35,0.14)] backdrop-blur-md"
            : "border-[#162a23]/10 bg-[#faf8f5]/90 py-5 backdrop-blur-sm"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-12"
        >
          <Link
            to="/"
            onClick={closeMenu}
            className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b85838]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1e3d32] text-[#faf8f5] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-105">
              <CalendarDays size={19} strokeWidth={1.8} />
            </span>
            <span className="font-serif text-2xl tracking-tight text-[#162a23]">
              Omni<span className="italic text-[#b85838]">Book</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden items-center gap-9 md:flex">
            <Link
              to="/services"
              className="relative py-1 text-sm font-medium text-[#3b4e47] transition-colors hover:text-[#162a23] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#b85838] after:transition-all after:duration-300 hover:after:w-full"
            >
              Services
            </Link>

            <Link
              to="/ai-assistant"
              className="relative py-1 text-sm font-medium text-[#3b4e47] transition-colors hover:text-[#162a23] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#b85838] after:transition-all after:duration-300 hover:after:w-full"
            >
              Booking Assistant
            </Link>

            <span className="h-4 w-px bg-[#162a23]/15" aria-hidden="true" />

            {!authChecked && (
              <span className="text-xs font-medium text-[#5f726b]">
                Checking session...
              </span>
            )}

            {authChecked && user && (
              <div className="flex items-center gap-5">
                <Link
                  to={isAdmin ? "/admin" : "/appointments"}
                  className="text-sm font-semibold text-[#1e3d32] underline decoration-[#b85838]/60 decoration-2 underline-offset-4 transition hover:decoration-[#b85838]"
                >
                  {isAdmin ? "Admin Dashboard" : "My Appointments"}
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#162a23]/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#162a23] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#162a23] hover:text-[#faf8f5] active:translate-y-0 disabled:opacity-50"
                >
                  <LogOut
                    size={14}
                    className="transition-transform duration-300 group-hover:-translate-x-0.5"
                  />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}

            {authChecked && !user && (
              <div className="flex items-center gap-5">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#162a23] transition-colors hover:text-[#b85838]"
                >
                  Sign in
                </Link>

                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-[#b85838] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#9f492d] hover:shadow-md hover:shadow-[#b85838]/20 active:translate-y-0"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#162a23]/15 text-[#162a23] transition-transform duration-200 active:scale-95 md:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        <div
          className={`grid transition-all duration-300 ease-out md:hidden ${
            menuOpen
              ? "grid-rows-[1fr] border-t border-[#162a23]/10 opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden bg-[#faf8f5]">
            <div className="flex flex-col space-y-4 px-6 py-6">
              <Link
                to="/services"
                onClick={closeMenu}
                className="text-base font-medium text-[#162a23] transition-transform hover:translate-x-1"
              >
                Explore Services
              </Link>
              <Link
                to="/ai-assistant"
                onClick={closeMenu}
                className="text-base font-medium text-[#162a23] transition-transform hover:translate-x-1"
              >
                Booking Assistant
              </Link>

              <div className="border-t border-[#162a23]/10 pt-4">
                {!authChecked && (
                  <p className="text-sm text-[#5f726b]">Checking session...</p>
                )}

                {authChecked && user && (
                  <div className="flex flex-col space-y-3">
                    <Link
                      to={isAdmin ? "/admin" : "/appointments"}
                      onClick={closeMenu}
                      className="text-base font-semibold text-[#1e3d32]"
                    >
                      {isAdmin ? "Admin Dashboard" : "My Appointments"}
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="inline-flex w-fit items-center gap-2 rounded-full border border-[#162a23]/20 px-4 py-2 text-sm font-medium text-[#9f492d]"
                    >
                      <LogOut size={15} />
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                )}

                {authChecked && !user && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="rounded-full border border-[#162a23]/20 py-2.5 text-center text-sm font-semibold text-[#162a23]"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={closeMenu}
                      className="rounded-full bg-[#b85838] py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Sign up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Asymmetric Editorial Hero Section */}
        <section className="mx-auto max-w-7xl px-6 pb-20 pt-12 sm:pt-16 lg:px-12 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Copy Column (7 cols) */}
            <div className="lg:col-span-7">
              <div
                className={`inline-flex items-center gap-2.5 rounded-full border border-[#162a23]/12 bg-[#f2ede4] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1e3d32] transition-all duration-700 ${
                  heroMounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#b85838]" />
                Healthcare &amp; Personal Care Scheduling
              </div>

              <h1
                style={{ transitionDelay: "90ms" }}
                className={`mt-7 font-serif text-4xl font-normal leading-[1.07] tracking-tight text-[#162a23] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-6xl lg:text-[4.35rem] ${
                  heroMounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-6 opacity-0"
                }`}
              >
                Good care starts with a{" "}
                <span className="italic text-[#b85838]">
                  better appointment.
                </span>
              </h1>

              <p
                style={{ transitionDelay: "180ms" }}
                className={`mt-6 max-w-xl text-base leading-relaxed text-[#445750] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-lg sm:leading-8 ${
                  heroMounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-6 opacity-0"
                }`}
              >
                From everyday consultations to personal care, find the right
                professional and a time that works for you.
              </p>

              {/* High-Contrast Primary CTA + Calm Secondary CTA */}
              <div
                style={{ transitionDelay: "270ms" }}
                className={`mt-9 flex flex-wrap items-center gap-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  heroMounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-6 opacity-0"
                }`}
              >
                <Link
                  to="/services"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#b85838] px-7 py-4 text-sm font-semibold text-white shadow-md shadow-[#b85838]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#9f492d] hover:shadow-lg hover:shadow-[#b85838]/25 active:translate-y-0"
                >
                  Explore Services
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/ai-assistant"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-[#162a23]/25 bg-white/70 px-7 py-4 text-sm font-semibold text-[#162a23] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#162a23] hover:bg-white active:translate-y-0"
                >
                  <MessageSquareHeart
                    size={16}
                    className="text-[#1e3d32] transition-transform duration-300 group-hover:scale-110"
                  />
                  Talk to Our Assistant
                </Link>
              </div>

              {/* Authenticated Personal Greeting Strip */}
              {authChecked && user && (
                <div className="mt-9 flex max-w-md items-center justify-between rounded-2xl border border-[#162a23]/12 bg-[#f2ede4]/80 px-5 py-3.5 transition-all duration-500">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1e3d32] text-[#faf8f5]">
                      <UserRound size={17} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#556962]">
                        Signed in
                      </p>
                      <p className="text-sm font-semibold text-[#162a23]">
                        Welcome back{user.name ? `, ${user.name}` : ""}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={isAdmin ? "/admin" : "/appointments"}
                    className="group inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#b85838] hover:underline"
                  >
                    {isAdmin ? "Dashboard" : "My Bookings"}
                    <MoveUpRight
                      size={14}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              )}

              {/* Clear Value Highlights */}
              <div
                style={{ transitionDelay: "360ms" }}
                className={`mt-11 grid max-w-lg grid-cols-2 gap-6 border-t border-[#162a23]/12 pt-6 transition-all duration-700 ${
                  heroMounted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-5 opacity-0"
                }`}
              >
                <div>
                  <p className="font-serif text-lg text-[#162a23]">
                    Upfront details
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4b5f58]">
                    Compare session durations, fees, and providers before you
                    book.
                  </p>
                </div>
                <div>
                  <p className="font-serif text-lg text-[#162a23]">
                    Guided search
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4b5f58]">
                    Tell our booking assistant what you need in plain language.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Asymmetric Image + Floating Availability Card (5 cols) */}
            <div
              style={{ transitionDelay: "160ms" }}
              className={`relative transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] lg:col-span-5 ${
                heroMounted
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-8 scale-[0.98] opacity-0"
              }`}
            >
              {/* Soft organic backdrop shape */}
              <div
                aria-hidden="true"
                className="absolute -right-4 -top-4 h-72 w-72 rounded-full bg-[#e9dfd1] opacity-70 blur-2xl"
              />

              <div className="group relative overflow-hidden rounded-t-[9rem] rounded-b-3xl border border-[#162a23]/12 bg-[#e8e2d7]">
                <img
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=80"
                  alt="Calm consultation space with natural light and attentive care"
                  className="h-[450px] w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03] sm:h-[530px]"
                />
              </div>

              {/* Integrated Floating Availability Note */}
              <div className="animate-gentle-float relative -mt-12 ml-4 mr-4 rounded-2xl border border-[#162a23]/12 bg-[#faf8f5]/95 p-5 shadow-[0_14px_34px_-12px_rgba(22,42,35,0.16)] backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1 sm:-left-10 sm:ml-0 sm:mr-14 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#1e3d32]">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b85838] opacity-70" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#b85838]" />
                      </span>
                      Live Slot Availability
                    </span>
                    <p className="mt-1.5 font-serif text-lg text-[#162a23]">
                      Same-week consultations &amp; care sessions
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4b5f58]">
                      Choose your specialist, pick an open time slot, and
                      confirm in seconds.
                    </p>
                  </div>

                  <Link
                    to="/services"
                    aria-label="Browse open appointment slots"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1e3d32] text-[#faf8f5] transition-all duration-300 hover:rotate-12 hover:bg-[#b85838]"
                  >
                    <MoveUpRight size={17} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dynamic Categories Section */}
        <section className="border-y border-[#162a23]/10 bg-[#f2ede4] py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b85838]">
                  Categories
                </p>
                <h2 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#162a23] sm:text-4xl">
                  Browse by area of care
                </h2>
              </div>

              <Link
                to="/services"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#1e3d32] underline decoration-[#b85838]/60 decoration-2 underline-offset-4 transition hover:decoration-[#b85838]"
              >
                View all services
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </Reveal>

            {catalogLoading ? (
              <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-48 animate-pulse rounded-2xl border border-[#162a23]/10 bg-[#faf8f5]"
                  />
                ))}
              </div>
            ) : catalogError ? (
              <Reveal className="mt-12 rounded-2xl border border-[#162a23]/15 bg-[#faf8f5] p-8">
                <p className="font-serif text-xl text-[#162a23]">
                  Unable to load categories right now.
                </p>
                <p className="mt-2 text-sm text-[#4b5f58]">
                  You can still explore all available appointments on the
                  services page.
                </p>
                <Link
                  to="/services"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#b85838] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#9f492d]"
                >
                  Open Services Directory
                </Link>
              </Reveal>
            ) : categories.length === 0 ? (
              <Reveal className="mt-12 rounded-2xl border border-[#162a23]/15 bg-[#faf8f5] p-8">
                <p className="font-serif text-xl text-[#162a23]">
                  Categories are being updated.
                </p>
                <p className="mt-2 text-sm text-[#4b5f58]">
                  Browse all active sessions directly in our services catalog.
                </p>
              </Reveal>
            ) : (
              <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {categories.map((category, idx) => {
                  const categoryId = category._id || category.id;
                  const themes = [
                    {
                      bg: "bg-[#faf8f5]",
                      accent: "bg-[#e3ebe3] text-[#1e3d32]",
                      borderHover: "hover:border-[#1e3d32]/40",
                      icon: <Stethoscope size={20} strokeWidth={1.7} />,
                    },
                    {
                      bg: "bg-[#fcf9f4]",
                      accent: "bg-[#f3e2d8] text-[#b85838]",
                      borderHover: "hover:border-[#b85838]/50",
                      icon: <Sparkles size={20} strokeWidth={1.7} />,
                    },
                    {
                      bg: "bg-[#f7f9f7]",
                      accent: "bg-[#dde6e1] text-[#1e3d32]",
                      borderHover: "hover:border-[#1e3d32]/40",
                      icon: <HeartHandshake size={20} strokeWidth={1.7} />,
                    },
                  ];
                  const theme = themes[idx % themes.length];

                  return (
                    <Reveal
                      key={categoryId || category.name}
                      delay={idx * 90}
                      className="h-full"
                    >
                      <Link
                        to={`/services?category=${encodeURIComponent(
                          categoryId || category.name
                        )}`}
                        className={`group flex h-full flex-col justify-between rounded-2xl border border-[#162a23]/12 ${theme.bg} p-7 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 ${theme.borderHover} hover:bg-white hover:shadow-[0_18px_40px_-18px_rgba(22,42,35,0.14)]`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span
                              className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-500 ease-out group-hover:scale-110 ${theme.accent}`}
                            >
                              {theme.icon}
                            </span>

                            <span className="font-serif text-sm italic text-[#5f726b] transition-colors duration-300 group-hover:text-[#b85838]">
                              0{idx + 1}
                            </span>
                          </div>

                          <h3 className="mt-7 font-serif text-2xl text-[#162a23] transition-transform duration-300 group-hover:translate-x-0.5">
                            {category.name}
                          </h3>

                          <p className="mt-2.5 text-sm leading-relaxed text-[#4b5f58]">
                            {category.description ||
                              `Explore specialists, durations, and open appointment slots in ${category.name}.`}
                          </p>
                        </div>

                        <div className="mt-8 flex items-center justify-between border-t border-[#162a23]/10 pt-4 text-xs font-bold uppercase tracking-wider text-[#1e3d32] group-hover:text-[#b85838]">
                          <span>Explore {category.name}</span>
                          <ArrowRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-1.5"
                          />
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 3. Services Discovery Section */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Sticky Intro Column */}
            <div className="lg:col-span-4">
              <Reveal className="lg:sticky lg:top-28">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b85838]">
                  Featured Services
                </p>
                <h2 className="mt-3 font-serif text-3xl font-normal leading-tight text-[#162a23] sm:text-4xl">
                  Sessions designed around your schedule.
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#4b5f58]">
                  Transparent durations, upfront fees, and instant online
                  booking—with zero hidden steps.
                </p>

                <Link
                  to="/services"
                  className="group mt-7 inline-flex items-center gap-2 rounded-full border border-[#162a23]/25 px-6 py-3 text-sm font-semibold text-[#162a23] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1e3d32] hover:bg-[#1e3d32] hover:text-white"
                >
                  Browse full directory
                  <MoveUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </Reveal>
            </div>

            {/* Editorial Service Rows */}
            <div className="lg:col-span-8">
              {catalogLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-36 animate-pulse rounded-2xl border border-[#162a23]/10 bg-[#f2ede4]"
                    />
                  ))}
                </div>
              ) : featuredServices.length === 0 ? (
                <Reveal className="rounded-2xl border border-[#162a23]/15 bg-[#f2ede4]/60 p-10">
                  <p className="font-serif text-2xl text-[#162a23]">
                    No featured services listed yet.
                  </p>
                  <p className="mt-2 text-sm text-[#4b5f58]">
                    Visit the services directory to check newly published
                    schedules and providers.
                  </p>
                  <Link
                    to="/services"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#b85838] px-6 py-3 text-sm font-semibold text-white"
                  >
                    Go to Services
                  </Link>
                </Reveal>
              ) : (
                <div className="divide-y divide-[#162a23]/12 border-y border-[#162a23]/12">
                  {featuredServices.map((service, idx) => {
                    const serviceId = service._id || service.id;
                    const priceLabel = formatPrice(service.price);
                    const durationLabel = formatDuration(service.duration);
                    const categoryLabel = getCategoryName(service);

                    return (
                      <Reveal
                        key={serviceId || service.name}
                        delay={idx * 80}
                      >
                        <article className="group relative py-7 transition-all duration-300 first:pt-6 last:pb-6 sm:px-5 hover:bg-[#f2ede4]/65">
                          {/* Sliding left accent indicator */}
                          <span
                            aria-hidden="true"
                            className="absolute bottom-4 left-0 top-4 w-[3px] origin-center scale-y-0 rounded-full bg-[#b85838] transition-transform duration-300 ease-out group-hover:scale-y-100"
                          />

                          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                            <div className="max-w-xl transition-transform duration-300 ease-out group-hover:translate-x-1.5">
                              <div className="flex flex-wrap items-center gap-3 text-xs">
                                <span className="rounded-full bg-[#e4ebe4] px-3 py-1 font-semibold text-[#1e3d32]">
                                  {categoryLabel}
                                </span>

                                {durationLabel && (
                                  <span className="inline-flex items-center gap-1 font-medium text-[#4b5f58]">
                                    <Clock size={13} />
                                    {durationLabel}
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-3 font-serif text-2xl text-[#162a23] transition-colors group-hover:text-[#1e3d32]">
                                {service.name}
                              </h3>

                              {service.description && (
                                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4b5f58]">
                                  {service.description}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center justify-between gap-6 border-t border-[#162a23]/10 pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                              {priceLabel && (
                                <p className="font-serif text-xl font-medium text-[#162a23]">
                                  {priceLabel}
                                </p>
                              )}

                              <Link
                                to={
                                  serviceId
                                    ? `/services?service=${encodeURIComponent(
                                        serviceId
                                      )}`
                                    : "/services"
                                }
                                className="inline-flex items-center gap-2 rounded-full bg-[#b85838] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all duration-300 hover:bg-[#9f492d] hover:shadow-md active:scale-95"
                              >
                                Book
                                <ArrowRight
                                  size={14}
                                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                                />
                              </Link>
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. How It Works — Three Simple Steps */}
        <section className="border-t border-[#162a23]/10 bg-[#f2ede4]/80 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b85838]">
                How It Works
              </p>
              <h2 className="mt-3 font-serif text-3xl font-normal text-[#162a23] sm:text-4xl">
                Book in three simple steps.
              </h2>
            </Reveal>

            <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
              <Reveal delay={0}>
                <div className="group border-t-2 border-[#162a23]/15 pt-6 transition-colors duration-300 hover:border-[#b85838]">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm italic text-[#b85838]">
                      01
                    </span>
                    <Search
                      size={19}
                      className="text-[#1e3d32] transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.8}
                    />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl text-[#162a23]">
                    Find your service.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4b5f58]">
                    Browse by category or describe what you need to locate the
                    right consultation or care session.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={110}>
                <div className="group border-t-2 border-[#162a23]/15 pt-6 transition-colors duration-300 hover:border-[#b85838]">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm italic text-[#b85838]">
                      02
                    </span>
                    <UserCheck
                      size={19}
                      className="text-[#1e3d32] transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.8}
                    />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl text-[#162a23]">
                    Choose a professional and suitable time.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4b5f58]">
                    Compare available providers and pick a date and time slot
                    that fits naturally into your day.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={220}>
                <div className="group border-t-2 border-[#162a23]/15 pt-6 transition-colors duration-300 hover:border-[#b85838]">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm italic text-[#b85838]">
                      03
                    </span>
                    <CalendarCheck2
                      size={19}
                      className="text-[#1e3d32] transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.8}
                    />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl text-[#162a23]">
                    Confirm your appointment.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4b5f58]">
                    Reserve your slot instantly and manage upcoming visits
                    anytime from your appointments page.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 5. Personal Booking Assistant Feature */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
          <Reveal direction="scale">
            <div className="overflow-hidden rounded-3xl border border-[#162a23]/12 bg-[#1e3d32] text-[#faf8f5] shadow-[0_24px_60px_-24px_rgba(22,42,35,0.3)]">
              <div className="grid items-center lg:grid-cols-12">
                <div className="p-8 sm:p-12 lg:col-span-7 lg:p-16">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e7b29e]">
                    Personal Booking Companion
                  </p>

                  <h2 className="mt-4 font-serif text-3xl font-normal leading-tight sm:text-4xl lg:text-[2.65rem]">
                    Not sure where to start? Just tell us what you need.
                  </h2>

                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[#dce6e0]">
                    Describe what you are looking for in your own words—a
                    routine consultation, a specific personal care session, or a
                    narrow window in your week—and our assistant will match you
                    with available services and open times.
                  </p>

                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <Link
                      to="/ai-assistant"
                      className="group inline-flex items-center gap-2.5 rounded-full bg-[#b85838] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#9f492d] hover:shadow-lg active:translate-y-0"
                    >
                      Talk to Our Assistant
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>

                {/* Clickable Example Prompt Cards */}
                <div className="border-t border-white/10 bg-[#173128] p-8 sm:p-12 lg:col-span-5 lg:border-l lg:border-t-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b4c9be]">
                    Try asking
                  </p>

                  <div className="mt-6 space-y-4">
                    {[
                      "I need a general wellness consultation this Friday morning.",
                      "Which personal care appointments take under 45 minutes?",
                      "Show me available providers for next week.",
                    ].map((promptText, index) => (
                      <Link
                        key={index}
                        to="/ai-assistant"
                        state={{ initialPrompt: promptText }}
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#1e3d32]/80 p-4 transition-all duration-300 hover:translate-x-1.5 hover:border-[#e7b29e]/40 hover:bg-[#23473a]"
                      >
                        <p className="font-serif text-base italic text-[#faf8f5]">
                          &ldquo;{promptText}&rdquo;
                        </p>
                        <MoveUpRight
                          size={16}
                          className="shrink-0 text-[#e7b29e] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* 6. Trust & Care Philosophy */}
        <section className="border-t border-[#162a23]/10 bg-[#faf8f5] pb-24 pt-20 lg:px-12">
          <div className="mx-auto max-w-7xl px-6 lg:px-0">
            <div className="grid gap-12 lg:grid-cols-12">
              <Reveal className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b85838]">
                  Why OmniBook
                </p>
                <h2 className="mt-3 font-serif text-3xl font-normal leading-tight text-[#162a23] sm:text-4xl">
                  Thoughtful scheduling that respects your time.
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#4b5f58]">
                  Booking an appointment should be straightforward from the
                  first search to the visit itself.
                </p>
              </Reveal>

              <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    icon: CalendarDays,
                    title: "Convenient appointment booking",
                    body: "Check real-time open slots without phone calls and reserve your time in a few clear steps.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Qualified service providers",
                    body: "Every listed service connects you with dedicated professionals in their specialty.",
                  },
                  {
                    icon: SlidersHorizontal,
                    title: "Flexible provider schedules",
                    body: "Compare open hours across providers and days to find a session that fits your week.",
                  },
                  {
                    icon: CheckCircle2,
                    title: "A simpler booking experience",
                    body: "Keep all your upcoming appointments, session details, and updates in one organized place.",
                  },
                ].map((item, idx) => {
                  const IconComponent = item.icon;
                  return (
                    <Reveal key={item.title} delay={idx * 85}>
                      <div className="group border-l-2 border-[#162a23]/15 pl-5 transition-all duration-300 hover:border-[#b85838] hover:pl-6">
                        <IconComponent
                          size={20}
                          className="text-[#1e3d32] transition-transform duration-300 group-hover:scale-110"
                          strokeWidth={1.75}
                        />
                        <h3 className="mt-3 font-serif text-xl text-[#162a23]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#4b5f58]">
                          {item.body}
                        </p>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#162a23]/12 bg-[#f2ede4] px-6 py-12 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/"
              className="font-serif text-2xl tracking-tight text-[#162a23]"
            >
              Omni<span className="italic text-[#b85838]">Book</span>
            </Link>
            <p className="mt-1.5 text-xs text-[#4b5f58]">
              Personal scheduling for healthcare, wellness, and everyday care.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#3b4e47]">
            <Link
              to="/services"
              className="transition-colors hover:text-[#b85838]"
            >
              Services
            </Link>
            <Link
              to="/ai-assistant"
              className="transition-colors hover:text-[#b85838]"
            >
              Booking Assistant
            </Link>
            {authChecked && user ? (
              <Link
                to={isAdmin ? "/admin" : "/appointments"}
                className="transition-colors hover:text-[#b85838]"
              >
                {isAdmin ? "Admin Dashboard" : "My Appointments"}
              </Link>
            ) : (
              <Link
                to="/login"
                className="transition-colors hover:text-[#b85838]"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-[#162a23]/10 pt-6 text-xs text-[#5f726b]">
          © {new Date().getFullYear()} OmniBook. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default Home;