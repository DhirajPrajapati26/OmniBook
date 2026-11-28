import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  CheckCircle2,
  LoaderCircle,
  UserRound,
} from "lucide-react";
import api from "../api/axios";

const ANY_PROVIDER = "any";

// "16:30" -> "4:30 PM"
const formatTime = (value) => {
  if (!/^\d{2}:\d{2}$/.test(value || "")) return value || "";
  const [h, m] = value.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
};

function Booking() {
  const { serviceId } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [loadingService, setLoadingService] = useState(true);

  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]); // [{ providerId, providerName, startTime, endTime }]
  const [providerChoice, setProviderChoice] = useState(ANY_PROVIDER);
  const [selectedSlot, setSelectedSlot] = useState(null); // one slot object

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const today = (() => {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
  })();

  // Load the service (name, price, duration) once.
  useEffect(() => {
    let cancelled = false;

    const loadService = async () => {
      setLoadingService(true);
      try {
        const response = await api.get("/services");
        const found = (response.data.services || []).find(
          (item) => item._id === serviceId
        );
        if (cancelled) return;

        if (found) {
          setService(found);
        } else {
          setError("This service could not be found or is no longer active.");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load the service.");
        }
      } finally {
        if (!cancelled) setLoadingService(false);
      }
    };

    loadService();
    return () => {
      cancelled = true;
    };
  }, [serviceId]);

  const fetchSlots = async (forDate) => {
    const response = await api.get("/bookings/slots", {
      params: { serviceId, date: forDate },
    });
    return response.data.slots || [];
  };

  // Load free slots whenever the date changes.
  useEffect(() => {
    if (!date || !serviceId) {
      setSlots([]);
      setSelectedSlot(null);
      return;
    }

    let cancelled = false;

    const loadSlots = async () => {
      setLoadingSlots(true);
      setError("");
      setNotice("");
      setSlots([]);
      setSelectedSlot(null);
      setProviderChoice(ANY_PROVIDER);

      try {
        const result = await fetchSlots(date);
        if (cancelled) return;

        setSlots(result);
        if (result.length === 0) {
          setNotice(
            "No available times on this date. Please choose another date."
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Could not load available time slots."
          );
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    };

    loadSlots();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, serviceId]);

  // Providers who have at least one free slot on this date.
  const providers = useMemo(() => {
    const map = new Map();
    slots.forEach((slot) => {
      if (!map.has(slot.providerId)) {
        map.set(slot.providerId, {
          id: slot.providerId,
          name: slot.providerName,
        });
      }
    });
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [slots]);

  // Times to show for the chosen provider ("any" merges all providers).
  const visibleTimes = useMemo(() => {
    const byTime = new Map();

    slots
      .filter(
        (slot) =>
          providerChoice === ANY_PROVIDER || slot.providerId === providerChoice
      )
      .forEach((slot) => {
        if (!byTime.has(slot.startTime)) byTime.set(slot.startTime, []);
        byTime.get(slot.startTime).push(slot);
      });

    return [...byTime.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([startTime, options]) => ({
        startTime,
        options,
        // With "any provider", the first provider who is free gets the booking.
        slot: options[0],
        providerCount: options.length,
      }));
  }, [slots, providerChoice]);

  const chooseProvider = (value) => {
    setProviderChoice(value);
    setSelectedSlot(null);
    setError("");
  };

  const confirmBooking = async () => {
    if (!selectedSlot || !service || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await api.post("/bookings/confirm", {
        confirmed: true,
        serviceId,
        providerId: selectedSlot.providerId,
        appointmentDate: date,
        startTime: selectedSlot.startTime,
      });

      navigate("/appointments", {
        state: { message: "Your appointment has been booked successfully." },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Booking failed. Please select another time and try again."
      );

      // Someone else may have taken the slot: refresh what is free.
      try {
        const result = await fetchSlots(date);
        setSlots(result);
        setSelectedSlot(null);
        if (result.length === 0) {
          setNotice(
            "No available times on this date. Please choose another date."
          );
        }
      } catch {
        // Keep the original booking error visible.
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-[#dfe4db] bg-white p-3.5 text-sm outline-none transition focus:border-[#78977b] focus:ring-4 focus:ring-[#e8eee5]";

  const selectedDateLabel = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const chipClass = (selected) =>
    `rounded-full border px-4 py-2 text-sm font-medium transition ${
      selected
        ? "border-[#214e41] bg-[#214e41] text-white"
        : "border-[#dfe4db] bg-white text-[#35483d] hover:border-[#78977b] hover:bg-[#f5f8f2]"
    } disabled:cursor-not-allowed disabled:opacity-60`;

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 text-[#263a31] sm:py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#426b55] hover:text-[#214e41]"
        >
          <ArrowLeft size={16} />
          Back to services
        </Link>

        <section className="mt-6 rounded-3xl border border-[#e5e7df] bg-white p-5 shadow-[0_12px_40px_rgba(33,78,65,0.06)] sm:p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8eee5] text-[#214e41]">
            <CalendarDays size={29} />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#78977b]">
            Make it yours
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#214e41]">
            {service ? `Book ${service.name}` : "Book an appointment"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#718078]">
            {service
              ? `${service.duration} minutes · ₹${service.price}. `
              : ""}
            Choose a date, pick a provider if you like, then select a time.
          </p>

          <div className="mt-8 space-y-6">
            {/* Date */}
            <div>
              <label
                htmlFor="date"
                className="mb-2 block text-sm font-semibold text-[#35483d]"
              >
                Appointment date
              </label>

              <input
                id="date"
                type="date"
                min={today}
                value={date}
                disabled={loadingService || !service}
                onChange={(event) => {
                  setDate(event.target.value);
                  setError("");
                }}
                className={fieldClass}
              />
            </div>

            {date && (
              <section aria-live="polite" className="space-y-6">
                {loadingSlots ? (
                  <div className="flex items-center gap-2 py-3 text-sm text-[#718078]">
                    <LoaderCircle size={18} className="animate-spin" />
                    Loading available times...
                  </div>
                ) : slots.length > 0 ? (
                  <>
                    {/* Provider */}
                    <div>
                      <h2 className="mb-3 text-sm font-semibold text-[#35483d]">
                        Provider
                      </h2>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => chooseProvider(ANY_PROVIDER)}
                          aria-pressed={providerChoice === ANY_PROVIDER}
                          className={chipClass(providerChoice === ANY_PROVIDER)}
                        >
                          Any available
                        </button>

                        {providers.map((provider) => (
                          <button
                            key={provider.id}
                            type="button"
                            disabled={submitting}
                            onClick={() => chooseProvider(provider.id)}
                            aria-pressed={providerChoice === provider.id}
                            className={chipClass(providerChoice === provider.id)}
                          >
                            {provider.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Times */}
                    <div>
                      <h2 className="mb-3 text-sm font-semibold text-[#35483d]">
                        Available times
                      </h2>

                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {visibleTimes.map(({ startTime, slot }) => {
                          const selected =
                            selectedSlot?.startTime === startTime &&
                            (providerChoice !== ANY_PROVIDER ||
                              selectedSlot?.providerId === slot.providerId);

                          return (
                            <button
                              key={startTime}
                              type="button"
                              disabled={submitting}
                              onClick={() => {
                                setSelectedSlot(slot);
                                setError("");
                              }}
                              aria-pressed={selected}
                              className={`rounded-lg border px-2 py-3 text-sm font-medium transition ${
                                selected
                                  ? "border-[#214e41] bg-[#214e41] text-white"
                                  : "border-[#dfe4db] bg-white text-[#35483d] hover:border-[#78977b] hover:bg-[#f5f8f2]"
                              } disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                              {formatTime(startTime)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : null}
              </section>
            )}

            {notice && (
              <p className="rounded-xl bg-[#f6f7f3] p-3 text-sm text-[#627067]">
                {notice}
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {/* Review */}
            {selectedSlot && service && (
              <section className="rounded-2xl border border-[#dfe7dc] bg-[#fbfcf9] p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-[#214e41]">
                  <CheckCircle2 size={19} />
                  Review your appointment
                </p>

                <div className="mt-4 space-y-3 text-sm text-[#627067]">
                  <div>
                    <p className="text-xs text-[#718078]">Service</p>
                    <p className="mt-1 font-semibold text-[#35483d]">
                      {service.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#718078]">Date</p>
                    <p className="mt-1 font-semibold text-[#35483d]">
                      {selectedDateLabel}
                    </p>
                  </div>

                  <p className="flex items-center gap-2">
                    <Clock size={16} />
                    {formatTime(selectedSlot.startTime)} –{" "}
                    {formatTime(selectedSlot.endTime)}
                  </p>

                  <p className="flex items-center gap-2">
                    <UserRound size={16} />
                    Provider: {selectedSlot.providerName}
                  </p>

                  <p>Duration: {service.duration} minutes</p>

                  <p className="font-semibold text-[#214e41]">
                    Price: ₹{service.price}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={confirmBooking}
                  disabled={submitting || loadingSlots}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#214e41] py-3.5 font-semibold text-white transition hover:bg-[#173b30] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} />
                      Confirm appointment
                    </>
                  )}
                </button>
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default Booking;