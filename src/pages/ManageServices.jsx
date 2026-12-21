import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Plus, Pencil, Trash2, X, RefreshCw, Clock,
  IndianRupee, BriefcaseBusiness, Leaf, Tag, Layers3,
} from "lucide-react";
import api from "../api/axios";

const emptyForm = { categoryId: "", name: "", description: "", duration: 30, price: "" };
const categoryIdOf = (service) =>
  service?.categoryId?._id || service?.categoryId || service?.category?._id || service?.category || "";

function ManageServices() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [serviceResponse, categoryResponse] = await Promise.all([
        api.get("/services/admin/all"),
        api.get("/categories"),
      ]);
      setServices(serviceResponse.data.services || []);
      setCategories(categoryResponse.data.categories || categoryResponse.data.category || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load services and categories. Check your admin login.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const activeCategories = useMemo(
    () => categories.filter((category) => category.isActive !== false),
    [categories]
  );

  const openAddForm = () => {
    setForm({ ...emptyForm, categoryId: activeCategories[0]?._id || "" });
    setEditingId(null);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const openEditForm = (service) => {
    setForm({
      categoryId: categoryIdOf(service),
      name: service.name || "",
      description: service.description || "",
      duration: service.duration || 30,
      price: service.price ?? "",
    });
    setEditingId(service._id);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setError(""); };
  const handleChange = (event) =>
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      categoryId: form.categoryId,
      name: form.name.trim(),
      description: form.description.trim(),
      duration: Number(form.duration),
      price: Number(form.price),
    };

    if (!payload.categoryId) {
      setError("Choose a category before saving this service.");
      setSaving(false);
      return;
    }
    if (!payload.name || !payload.description || !Number.isFinite(payload.duration) ||
        payload.duration <= 0 || !Number.isFinite(payload.price) || payload.price < 0) {
      setError("Enter a name, description, valid duration, and non-negative price.");
      setSaving(false);
      return;
    }

    try {
      if (editingId) {
        await api.patch(`/services/${editingId}`, payload);
        setNotice("Service details have been updated.");
      } else {
        await api.post("/services", payload);
        setNotice("The new service is ready to be assigned to a provider.");
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save this service. Please review the details and try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (service) => {
    if (!window.confirm(`Deactivate "${service.name}"? Existing bookings will remain, but customers will no longer be able to book it.`)) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/services/${service._id}`);
      setNotice(`${service.name} has been deactivated.`);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to deactivate this service.");
    }
  };

  const categoryName = (service) => {
    const id = categoryIdOf(service);
    const category = categories.find((item) => item._id === id);
    return service.categoryId?.name || service.category?.name || category?.name || "Uncategorised";
  };

  const inputClass = "mt-2 w-full rounded-xl border border-[#dedfd5] bg-[#fffefa] px-4 py-3 text-sm text-[#263a31] outline-none transition placeholder:text-[#9aa49c] focus:border-[#78977b] focus:ring-4 focus:ring-[#e8eee5]";

  return (
    <div className="min-h-screen bg-[#f7f6f0] text-[#263a31]">
      <header className="border-b border-[#e7e6dc] bg-[#fbfaf5]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/admin" className="flex items-center gap-3">
            <span className="rounded-xl bg-[#214e41] p-2.5 text-white"><Layers3 size={21} /></span>
            <span className="text-lg font-bold tracking-tight text-[#214e41]">OmniBook <span className="font-medium text-[#8a9b83]">/ Studio</span></span>
          </Link>
          <Link to="/admin" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#526157] hover:bg-[#edf1e9]">
            <ArrowLeft size={17} /> Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#829579]"><Leaf size={14} /> The catalogue</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#214e41] sm:text-4xl">Services, with a little structure.</h1>
            <p className="mt-3 text-sm leading-6 text-[#778078]">Every service belongs to a category. Keep the catalogue clear so customers can find the right appointment without guesswork.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/categories" className="inline-flex items-center gap-2 rounded-xl border border-[#d9dfd4] bg-[#fffefa] px-4 py-3 text-sm font-semibold text-[#405347] hover:bg-[#f0f3eb]"><Tag size={16} /> Categories</Link>
            <button type="button" onClick={fetchData} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#d9dfd4] bg-[#fffefa] px-4 py-3 text-sm font-semibold text-[#405347] hover:bg-[#f0f3eb] disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh</button>
            <button type="button" onClick={openAddForm} className="inline-flex items-center gap-2 rounded-xl bg-[#214e41] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#173b30]"><Plus size={17} /> Add service</button>
          </div>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e6e5da] bg-[#fffefa] p-4"><p className="text-xs uppercase tracking-wider text-[#899187]">All services</p><p className="mt-2 text-2xl font-semibold text-[#214e41]">{services.length}</p></div>
          <div className="rounded-2xl border border-[#e6e5da] bg-[#fffefa] p-4"><p className="text-xs uppercase tracking-wider text-[#899187]">Currently bookable</p><p className="mt-2 text-2xl font-semibold text-[#214e41]">{services.filter((item) => item.isActive !== false).length}</p></div>
          <div className="rounded-2xl border border-[#e6e5da] bg-[#fffefa] p-4"><p className="text-xs uppercase tracking-wider text-[#899187]">Active categories</p><p className="mt-2 text-2xl font-semibold text-[#214e41]">{activeCategories.length}</p></div>
        </div>

        {notice && <div role="status" className="mt-5 rounded-xl border border-[#d5e2d3] bg-[#f0f6ee] p-4 text-sm text-[#285b3b]">{notice}</div>}
        {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        {showForm && (
          <section className="mt-7 rounded-[1.75rem] border border-[#e5e5da] bg-[#fffefa] p-5 shadow-[0_14px_45px_rgba(33,78,65,.06)] sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#829579]">Service details</p><h2 className="mt-2 text-xl font-semibold text-[#214e41]">{editingId ? "Refine this service" : "Add something to the catalogue"}</h2><p className="mt-1 text-sm text-[#7a837a]">Choose its category first, then set the time and price.</p></div>
              <button type="button" onClick={closeForm} aria-label="Close form" className="rounded-xl p-2 text-[#718078] hover:bg-[#f0f2ed]"><X size={20} /></button>
            </div>
            {activeCategories.length === 0 && !editingId ? <p className="rounded-xl bg-[#f6f1e6] p-4 text-sm text-[#79633f]">Create an active category before adding a service. <Link className="font-semibold underline underline-offset-4" to="/admin/categories">Manage categories</Link>.</p> : (
              <form onSubmit={handleSubmit}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-semibold text-[#35483d] sm:col-span-2">Category
                    <select name="categoryId" value={form.categoryId} onChange={handleChange} required className={inputClass}>
                      <option value="">Choose a category</option>
                      {categories.map((category) => <option key={category._id} value={category._id} disabled={category.isActive === false && category._id !== form.categoryId}>{category.name}{category.isActive === false ? " · inactive" : ""}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-semibold text-[#35483d]">Service name
                    <input name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="e.g. Initial consultation" required />
                  </label>
                  <label className="text-sm font-semibold text-[#35483d]">Duration (minutes)
                    <input name="duration" type="number" min="1" value={form.duration} onChange={handleChange} className={inputClass} required />
                  </label>
                  <label className="text-sm font-semibold text-[#35483d]">Price (₹)
                    <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} className={inputClass} placeholder="500" required />
                  </label>
                  <label className="text-sm font-semibold text-[#35483d] sm:col-span-2">Description
                    <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={inputClass} placeholder="A short, useful explanation of what this appointment includes." required />
                  </label>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="submit" disabled={saving || (!editingId && activeCategories.length === 0)} className="rounded-xl bg-[#214e41] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173b30] disabled:opacity-50">{saving ? "Saving…" : editingId ? "Save changes" : "Create service"}</button>
                  <button type="button" onClick={closeForm} className="rounded-xl border border-[#dfe4db] px-6 py-3 text-sm font-semibold text-[#46564c] hover:bg-[#f4f5f0]">Cancel</button>
                </div>
              </form>
            )}
          </section>
        )}

        <section className="mt-9">
          <div className="mb-4 flex items-end justify-between"><div><h2 className="text-xl font-semibold text-[#263a31]">The service list</h2><p className="mt-1 text-sm text-[#818980]">Services remain here when deactivated, so older appointments still make sense.</p></div><span className="text-sm font-medium text-[#7b867c]">{services.length} total</span></div>
          {loading ? <div className="rounded-3xl border border-[#e5e7df] bg-[#fffefa] p-12 text-center text-[#718078]"><RefreshCw size={22} className="mx-auto mb-3 animate-spin" />Loading catalogue…</div> : services.length === 0 ? <div className="rounded-3xl border border-dashed border-[#d9dfd6] bg-[#fffefa] p-12 text-center"><BriefcaseBusiness size={34} className="mx-auto text-[#829579]" /><h3 className="mt-4 font-semibold">A fresh page</h3><p className="mt-2 text-sm text-[#718078]">There are no services yet. Start by creating a category, then add a service.</p><Link to="/admin/categories" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#214e41] underline underline-offset-4">Create a category <Tag size={14} /></Link></div> : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {services.map((service) => <article key={service._id} className="flex flex-col rounded-[1.5rem] border border-[#e5e5da] bg-[#fffefa] p-5 transition hover:border-[#cbd8c7] hover:shadow-[0_12px_32px_rgba(33,78,65,.06)]">
                <div className="flex items-start justify-between gap-3"><span className="inline-flex items-center gap-2 rounded-full bg-[#edf2e9] px-3 py-1.5 text-xs font-semibold text-[#426b55]"><Tag size={13} />{categoryName(service)}</span><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${service.isActive === false ? "bg-[#f0f1ed] text-[#68736b]" : "bg-[#e8eee5] text-[#285b3b]"}`}>{service.isActive === false ? "Inactive" : "Active"}</span></div>
                <h3 className="mt-5 text-lg font-semibold text-[#263a31]">{service.name}</h3><p className="mt-2 min-h-12 flex-1 text-sm leading-6 text-[#778078]">{service.description || "No description provided."}</p>
                <div className="mt-5 flex gap-5 border-t border-[#edf0e9] pt-4 text-sm text-[#647168]"><span className="inline-flex items-center gap-1.5"><Clock size={15} />{service.duration} min</span><span className="inline-flex items-center gap-1 font-semibold text-[#214e41]"><IndianRupee size={14} />{service.price}</span></div>
                <div className="mt-5 flex gap-2"><button type="button" onClick={() => openEditForm(service)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#dfe4db] px-3 py-2.5 text-sm font-semibold text-[#46564c] hover:bg-[#f4f5f0]"><Pencil size={15} /> Edit</button>{service.isActive !== false && <button type="button" onClick={() => handleDeactivate(service)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#ead7d1] px-3 py-2.5 text-sm font-semibold text-[#a04f42] hover:bg-[#fbefec]"><Trash2 size={15} /> Deactivate</button>}</div>
              </article>)}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ManageServices;
