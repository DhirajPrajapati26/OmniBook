import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Clock,
  Leaf,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import api from "../api/axios";

// If your server mounts these routers under different paths, change them here.
const PROVIDERS_URL = "/providers";
const PROVIDER_SERVICES_URL = "/provider-services";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DEFAULT_PERIOD = { startTime: "09:00", endTime: "17:00" };

const defaultSchedule = () =>
  DAYS.map((_, dayOfWeek) => {
    const working = dayOfWeek >= 1 && dayOfWeek <= 6; // Monday to Saturday
    return {
      dayOfWeek,
      isWorkingDay: working,
      workingPeriods: working ? [{ ...DEFAULT_PERIOD }] : [],
    };
  });

// Make sure there is one entry for each of the 7 days.
const normalizeSchedule = (weekly = []) =>
  DAYS.map((_, dayOfWeek) => {
    const entry = weekly.find((item) => item.dayOfWeek === dayOfWeek);
    if (!entry) return { dayOfWeek, isWorkingDay: false, workingPeriods: [] };
    return {
      dayOfWeek,
      isWorkingDay: Boolean(entry.isWorkingDay),
      workingPeriods: (entry.workingPeriods || []).map((period) => ({
        startTime: period.startTime,
        endTime: period.endTime,
      })),
    };
  });

const toMinutes = (time) => {
  const [h, m] = String(time || "").split(":").map(Number);
  return h * 60 + m;
};

// Returns an error message, or "" when the schedule is valid.
const validateSchedule = (schedule) => {
  for (const day of schedule) {
    if (!day.isWorkingDay) continue;
    const name = DAYS[day.dayOfWeek];

    if (day.workingPeriods.length === 0) {
      return `${name}: add a time range or mark the day as closed.`;
    }

    const periods = [...day.workingPeriods].sort(
      (a, b) => toMinutes(a.startTime) - toMinutes(b.startTime)
    );

    for (let i = 0; i < periods.length; i += 1) {
      const { startTime, endTime } = periods[i];
      if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
        return `${name}: enter both a start and an end time.`;
      }
      if (toMinutes(startTime) >= toMinutes(endTime)) {
        return `${name}: the end time must be after the start time.`;
      }
      if (i > 0 && toMinutes(startTime) < toMinutes(periods[i - 1].endTime)) {
        return `${name}: time ranges must not overlap.`;
      }
    }
  }
  return "";
};

const schedulePayload = (schedule) =>
  schedule.map((day) =>
    day.isWorkingDay && day.workingPeriods.length > 0
      ? day
      : { dayOfWeek: day.dayOfWeek, isWorkingDay: false, workingPeriods: [] }
  );

const inputClass =
  "w-full rounded-xl border border-[#dfe4db] bg-white p-3 text-sm outline-none transition focus:border-[#78977b] focus:ring-4 focus:ring-[#e8eee5] disabled:opacity-60";

const timeInputClass =
  "rounded-lg border border-[#dfe4db] bg-white px-2 py-1.5 text-sm outline-none focus:border-[#78977b]";

/* ------------------------------------------------------------------ */
/* Weekly schedule editor                                              */
/* ------------------------------------------------------------------ */

function ScheduleEditor({ value, onChange, disabled }) {
  const updateDay = (dayOfWeek, patch) =>
    onChange(
      value.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, ...patch } : day))
    );

  const toggleDay = (day) => {
    if (day.isWorkingDay) {
      updateDay(day.dayOfWeek, { isWorkingDay: false });
    } else {
      updateDay(day.dayOfWeek, {
        isWorkingDay: true,
        workingPeriods:
          day.workingPeriods.length > 0
            ? day.workingPeriods
            : [{ ...DEFAULT_PERIOD }],
      });
    }
  };

  const changePeriod = (day, index, field, newValue) =>
    updateDay(day.dayOfWeek, {
      workingPeriods: day.workingPeriods.map((period, i) =>
        i === index ? { ...period, [field]: newValue } : period
      ),
    });

  const addPeriod = (day) =>
    updateDay(day.dayOfWeek, {
      workingPeriods: [
        ...day.workingPeriods,
        { startTime: "14:00", endTime: "17:00" },
      ],
    });

  const removePeriod = (day, index) =>
    updateDay(day.dayOfWeek, {
      workingPeriods: day.workingPeriods.filter((_, i) => i !== index),
    });

  return (
    <div className="space-y-3">
      {value.map((day) => (
        <div
          key={day.dayOfWeek}
          className="flex flex-col gap-2 rounded-xl border border-[#edf0e9] bg-[#fbfcf9] p-3 sm:flex-row sm:items-start"
        >
          <label className="flex w-40 shrink-0 items-center gap-2 text-sm font-semibold text-[#35483d]">
            <input
              type="checkbox"
              checked={day.isWorkingDay}
              disabled={disabled}
              onChange={() => toggleDay(day)}
              className="h-4 w-4 accent-[#214e41]"
            />
            {DAYS[day.dayOfWeek]}
          </label>

          {day.isWorkingDay ? (
            <div className="flex-1 space-y-2">
              {day.workingPeriods.map((period, index) => (
                <div key={index} className="flex flex-wrap items-center gap-2">
                  <input
                    type="time"
                    value={period.startTime}
                    disabled={disabled}
                    onChange={(e) =>
                      changePeriod(day, index, "startTime", e.target.value)
                    }
                    className={timeInputClass}
                    aria-label={`${DAYS[day.dayOfWeek]} start time`}
                  />
                  <span className="text-sm text-[#718078]">to</span>
                  <input
                    type="time"
                    value={period.endTime}
                    disabled={disabled}
                    onChange={(e) =>
                      changePeriod(day, index, "endTime", e.target.value)
                    }
                    className={timeInputClass}
                    aria-label={`${DAYS[day.dayOfWeek]} end time`}
                  />
                  {day.workingPeriods.length > 1 && (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => removePeriod(day, index)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      aria-label="Remove time range"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                disabled={disabled}
                onClick={() => addPeriod(day)}
                className="text-xs font-semibold text-[#315c42] hover:underline"
              >
                + Add another time range (for example after a break)
              </button>
            </div>
          ) : (
            <p className="py-1 text-sm text-[#9aa29a]">Closed</p>
          )}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One provider                                                        */
/* ------------------------------------------------------------------ */

function ProviderCard({ provider, assignedServices, allServices, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [schedule, setSchedule] = useState(() =>
    normalizeSchedule(provider.weeklySchedule)
  );
  const [closedDate, setClosedDate] = useState("");
  const [serviceToAssign, setServiceToAssign] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const assignableServices = allServices.filter(
    (service) =>
      service.isActive !== false &&
      !assignedServices.some((assigned) => assigned._id === service._id)
  );

  const run = async (action, successMessage) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(successMessage);
      await onChanged();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const saveSchedule = () => {
    const problem = validateSchedule(schedule);
    if (problem) {
      setError(problem);
      return;
    }
    run(async () => {
      await api.patch(`${PROVIDERS_URL}/admin/${provider._id}/schedule`, {
        weeklySchedule: schedulePayload(schedule),
      });
      setEditing(false);
    }, "Schedule saved.");
  };

  const exceptions = provider.dateExceptions || [];

  const saveExceptions = (list, message) =>
    run(
      () =>
        api.patch(`${PROVIDERS_URL}/admin/${provider._id}/schedule`, {
          dateExceptions: list,
        }),
      message
    );

  const addClosedDate = () => {
    if (!closedDate) return;
    if (exceptions.some((item) => item.date === closedDate)) {
      setError("That date is already in the list.");
      return;
    }
    saveExceptions(
      [...exceptions, { date: closedDate, isClosed: true, blockedPeriods: [] }],
      "Day off added."
    );
    setClosedDate("");
  };

  const removeException = (date) =>
    saveExceptions(
      exceptions.filter((item) => item.date !== date),
      "Day off removed."
    );

  const assignService = () => {
    if (!serviceToAssign) return;
    run(
      () =>
        api.post(`${PROVIDER_SERVICES_URL}/admin/assign`, {
          providerId: provider._id,
          serviceId: serviceToAssign,
        }),
      "Service assigned."
    ).then(() => setServiceToAssign(""));
  };

  const sortedExceptions = [...exceptions].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <article className="rounded-3xl border border-[#e5e7df] bg-white p-5 shadow-[0_8px_28px_rgba(33,78,65,0.04)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8eee5] text-[#214e41]">
            <UserRound size={21} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#263a31]">{provider.name}</h2>
            <span
              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                provider.isActive
                  ? "bg-[#e8eee5] text-[#285b3b]"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {provider.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSchedule(normalizeSchedule(provider.weeklySchedule));
            setEditing((open) => !open);
            setError("");
            setNotice("");
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-[#d9dfd6] bg-white px-4 py-2 text-sm font-semibold text-[#46564c] hover:bg-[#f4f5f0]"
        >
          <Clock size={16} />
          {editing ? "Close schedule" : "Edit schedule"}
        </button>
      </div>

      {/* Services */}
      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-wide text-[#78977b]">
          Services offered
        </p>

        <div className="mt-2 flex flex-wrap gap-2">
          {assignedServices.length === 0 ? (
            <p className="text-sm text-[#9aa29a]">
              No services yet. Customers cannot book this provider until you
              assign one.
            </p>
          ) : (
            assignedServices.map((service) => (
              <span
                key={service._id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f3ed] px-3 py-1 text-sm text-[#35483d]"
              >
                <BriefcaseBusiness size={14} /> {service.name}
              </span>
            ))
          )}
        </div>

        {assignableServices.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <select
              value={serviceToAssign}
              disabled={busy}
              onChange={(e) => setServiceToAssign(e.target.value)}
              className={`${inputClass} max-w-xs`}
              aria-label={`Assign a service to ${provider.name}`}
            >
              <option value="">Assign a service…</option>
              {assignableServices.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busy || !serviceToAssign}
              onClick={assignService}
              className="rounded-xl bg-[#214e41] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173b30] disabled:opacity-50"
            >
              Assign
            </button>
          </div>
        )}
      </div>

      {/* Days off */}
      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-wide text-[#78977b]">
          Days off and blocked dates
        </p>

        <div className="mt-2 flex flex-wrap gap-2">
          {sortedExceptions.length === 0 && (
            <p className="text-sm text-[#9aa29a]">None.</p>
          )}
          {sortedExceptions.map((item) => (
            <span
              key={item.date}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-800"
            >
              <CalendarDays size={14} />
              {item.date}
              {!item.isClosed && item.blockedPeriods?.length > 0
                ? ` (blocked ${item.blockedPeriods
                    .map((p) => `${p.startTime}-${p.endTime}`)
                    .join(", ")})`
                : ""}
              <button
                type="button"
                disabled={busy}
                onClick={() => removeException(item.date)}
                className="rounded-full p-0.5 hover:bg-amber-100"
                aria-label={`Remove ${item.date}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="date"
            value={closedDate}
            disabled={busy}
            onChange={(e) => setClosedDate(e.target.value)}
            className={`${inputClass} max-w-[200px]`}
            aria-label="Add a day off"
          />
          <button
            type="button"
            disabled={busy || !closedDate}
            onClick={addClosedDate}
            className="rounded-xl border border-[#d9dfd6] bg-white px-4 py-2 text-sm font-semibold text-[#46564c] hover:bg-[#f4f5f0] disabled:opacity-50"
          >
            Add day off
          </button>
        </div>
      </div>

      {/* Schedule editor */}
      {editing && (
        <div className="mt-6 border-t border-[#edf0e9] pt-5">
          <p className="mb-3 text-sm font-semibold text-[#35483d]">
            Weekly working hours
          </p>

          <ScheduleEditor value={schedule} onChange={setSchedule} disabled={busy} />

          <button
            type="button"
            disabled={busy}
            onClick={saveSchedule}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#214e41] px-5 py-3 text-sm font-semibold text-white hover:bg-[#173b30] disabled:opacity-60"
          >
            <Save size={16} />
            {busy ? "Saving..." : "Save schedule"}
          </button>
        </div>
      )}

      {notice && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-[#d5e2d3] bg-[#f0f6ee] p-3 text-sm text-[#285b3b]"
        >
          {notice}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function ManageProviders() {
  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  const [assignments, setAssignments] = useState({}); // providerId -> [service]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [newSchedule, setNewSchedule] = useState(defaultSchedule);
  const [newServiceIds, setNewServiceIds] = useState([]);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [providerResponse, serviceResponse] = await Promise.all([
        api.get(`${PROVIDERS_URL}/admin`),
        api.get("/services/admin/all"),
      ]);

      const providerList = providerResponse.data.providers || [];
      const serviceList = serviceResponse.data.services || [];

      // Which services does each provider offer?
      const results = await Promise.allSettled(
        serviceList
          .filter((service) => service.isActive !== false)
          .map(async (service) => {
            const response = await api.get(
              `${PROVIDER_SERVICES_URL}/service/${service._id}`
            );
            return { service, providers: response.data.providers || [] };
          })
      );

      const map = {};
      results.forEach((result) => {
        if (result.status !== "fulfilled") return;
        result.value.providers.forEach((provider) => {
          if (!map[provider._id]) map[provider._id] = [];
          map[provider._id].push(result.value.service);
        });
      });

      setProviders(providerList);
      setServices(serviceList);
      setAssignments(map);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load providers. Check your admin login."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeServices = useMemo(
    () => services.filter((service) => service.isActive !== false),
    [services]
  );

  const toggleNewService = (id) =>
    setNewServiceIds((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    );

  const createProvider = async (event) => {
    event.preventDefault();
    setFormError("");
    setNotice("");

    if (!name.trim()) {
      setFormError("Please enter the provider's name.");
      return;
    }

    const problem = validateSchedule(newSchedule);
    if (problem) {
      setFormError(problem);
      return;
    }

    setCreating(true);

    try {
      const response = await api.post(`${PROVIDERS_URL}/admin`, {
        name: name.trim(),
        weeklySchedule: schedulePayload(newSchedule),
      });

      const created = response.data.provider;
      const failed = [];

      for (const serviceId of newServiceIds) {
        try {
          await api.post(`${PROVIDER_SERVICES_URL}/admin/assign`, {
            providerId: created._id,
            serviceId,
          });
        } catch {
          failed.push(serviceId);
        }
      }

      setNotice(
        failed.length
          ? `${created.name} was added, but ${failed.length} service(s) could not be assigned. Assign them below.`
          : `${created.name} was added.`
      );
      setName("");
      setNewSchedule(defaultSchedule());
      setNewServiceIds([]);
      setShowForm(false);
      await load();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Could not create the provider."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 text-[#263a31] sm:py-12">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#426b55] hover:text-[#214e41]"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <header className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#78977b]">
              <Leaf size={15} /> Admin
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Manage providers
            </h1>
            <p className="mt-2 text-sm text-[#718078]">
              Add the people who deliver your services, set their working
              hours, and choose which services each one offers.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((open) => !open);
              setFormError("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#214e41] px-5 py-3 font-semibold text-white transition hover:bg-[#173b30]"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Cancel" : "Add provider"}
          </button>
        </header>

        {notice && (
          <p
            role="status"
            className="mt-6 rounded-xl border border-[#d5e2d3] bg-[#f0f6ee] p-4 text-sm text-[#285b3b]"
          >
            {notice}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={createProvider}
            className="mt-6 space-y-6 rounded-3xl border border-[#e5e7df] bg-white p-5 shadow-[0_12px_40px_rgba(33,78,65,0.06)] sm:p-7"
          >
            <h2 className="text-xl font-bold text-[#214e41]">New provider</h2>

            <div>
              <label
                htmlFor="provider-name"
                className="mb-2 block text-sm font-semibold text-[#35483d]"
              >
                Name
              </label>
              <input
                id="provider-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="For example, Priya Sharma"
                className={inputClass}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-[#35483d]">
                Services offered
              </p>
              {activeServices.length === 0 ? (
                <p className="text-sm text-[#9aa29a]">
                  There are no active services yet. Add a service first, then
                  assign it to this provider.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {activeServices.map((service) => {
                    const selected = newServiceIds.includes(service._id);
                    return (
                      <button
                        key={service._id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleNewService(service._id)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                          selected
                            ? "border-[#214e41] bg-[#214e41] text-white"
                            : "border-[#dfe4db] bg-white text-[#35483d] hover:border-[#78977b]"
                        }`}
                      >
                        {service.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-[#35483d]">
                Weekly working hours
              </p>
              <ScheduleEditor
                value={newSchedule}
                onChange={setNewSchedule}
                disabled={creating}
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-xl bg-[#214e41] px-6 py-3 font-semibold text-white hover:bg-[#173b30] disabled:opacity-60"
            >
              <Save size={17} />
              {creating ? "Saving..." : "Save provider"}
            </button>
          </form>
        )}

        {loading ? (
          <div className="py-16 text-center text-[#718078]">
            <RefreshCw
              size={23}
              className="mx-auto mb-3 animate-spin text-[#78977b]"
            />
            Loading providers...
          </div>
        ) : providers.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#d9dfd6] bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8eee5] text-[#214e41]">
              <UserRound size={29} />
            </div>
            <h2 className="mt-5 text-lg font-bold">No providers yet</h2>
            <p className="mt-2 text-sm text-[#718078]">
              Customers can only book a service once a provider offers it.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {providers.map((provider) => (
              <ProviderCard
                key={provider._id}
                provider={provider}
                assignedServices={assignments[provider._id] || []}
                allServices={services}
                onChanged={load}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default ManageProviders;