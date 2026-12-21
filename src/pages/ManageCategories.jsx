import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Tag, RefreshCw, X, Layers3, Leaf, Archive } from "lucide-react";
import api from "../api/axios";

const emptyForm = { name: "", description: "" };

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/categories");
      setCategories(response.data.categories || response.data.category || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load categories. Check your admin access.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  const openAdd = () => { setEditingId(null); setForm(emptyForm); setShowForm(true); setError(""); setNotice(""); };
  const openEdit = (category) => { setEditingId(category._id); setForm({ name: category.name || "", description: category.description || "" }); setShowForm(true); setError(""); setNotice(""); };
  const closeForm = () => { setShowForm(false); setForm(emptyForm); setEditingId(null); };
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const payload = { name: form.name.trim(), description: form.description.trim() };
    if (!payload.name || !payload.description) { setError("A category name and description are both required."); return; }
    setSaving(true); setError(""); setNotice("");
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
        setNotice("Category details updated.");
      } else {
        await api.post("/categories", payload);
        setNotice("Category created. You can now add services to it.");
      }
      closeForm();
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save this category.");
    } finally { setSaving(false); }
  };

  const deactivate = async (category) => {
    if (!window.confirm(`Deactivate "${category.name}"? Its services and existing bookings will remain in the records, but the category will no longer be available for new bookings.`)) return;
    setError(""); setNotice("");
    try {
      await api.delete(`/categories/${category._id}`);
      setNotice(`${category.name} has been deactivated.`);
      await loadCategories();
    } catch (err) { setError(err.response?.data?.message || "Could not deactivate this category."); }
  };

  const fieldClass = "mt-2 w-full rounded-xl border border-[#dedfd5] bg-[#fffefa] px-4 py-3 text-sm outline-none focus:border-[#78977b] focus:ring-4 focus:ring-[#e8eee5]";

  return <div className="min-h-screen bg-[#f7f6f0] text-[#263a31]">
    <header className="border-b border-[#e7e6dc] bg-[#fbfaf5]"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8"><Link to="/admin" className="flex items-center gap-3"><span className="rounded-xl bg-[#214e41] p-2.5 text-white"><Layers3 size={21} /></span><span className="text-lg font-bold text-[#214e41]">OmniBook <span className="font-medium text-[#8a9b83]">/ Studio</span></span></Link><Link to="/admin" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#526157] hover:bg-[#edf1e9]"><ArrowLeft size={16} /> Dashboard</Link></div></header>
    <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#829579]"><Leaf size={14} /> Organise the catalogue</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#214e41] sm:text-4xl">Categories</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#778078]">Give related services a home. Customers can use these categories to narrow down the services they are looking for.</p></div><div className="flex gap-2"><button type="button" onClick={loadCategories} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#d9dfd4] bg-[#fffefa] px-4 py-3 text-sm font-semibold hover:bg-[#f0f3eb]"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh</button><button type="button" onClick={openAdd} className="inline-flex items-center gap-2 rounded-xl bg-[#214e41] px-5 py-3 text-sm font-semibold text-white hover:bg-[#173b30]"><Plus size={17} /> New category</button></div></div>
      <div className="mt-7 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-[#e6e5da] bg-[#fffefa] p-4"><p className="text-xs uppercase tracking-wider text-[#899187]">Total categories</p><p className="mt-2 text-2xl font-semibold text-[#214e41]">{categories.length}</p></div><div className="rounded-2xl border border-[#e6e5da] bg-[#fffefa] p-4"><p className="text-xs uppercase tracking-wider text-[#899187]">Active</p><p className="mt-2 text-2xl font-semibold text-[#214e41]">{categories.filter((item) => item.isActive !== false).length}</p></div><div className="rounded-2xl border border-[#e6e5da] bg-[#fffefa] p-4"><p className="text-xs uppercase tracking-wider text-[#899187]">Inactive</p><p className="mt-2 text-2xl font-semibold text-[#214e41]">{categories.filter((item) => item.isActive === false).length}</p></div></div>
      {notice && <p role="status" className="mt-5 rounded-xl border border-[#d5e2d3] bg-[#f0f6ee] p-4 text-sm text-[#285b3b]">{notice}</p>}
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {showForm && <section className="mt-7 rounded-[1.6rem] border border-[#e5e5da] bg-[#fffefa] p-5 shadow-[0_14px_45px_rgba(33,78,65,.06)] sm:p-7"><div className="mb-5 flex justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-[#829579]">Category details</p><h2 className="mt-2 text-xl font-semibold text-[#214e41]">{editingId ? "Edit category" : "Create a category"}</h2></div><button type="button" onClick={closeForm} aria-label="Close form" className="rounded-xl p-2 hover:bg-[#f0f2ed]"><X size={19} /></button></div><form onSubmit={submit} className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold sm:col-span-1">Name<input name="name" value={form.name} onChange={change} className={fieldClass} placeholder="e.g. Consultations" required /></label><label className="text-sm font-semibold sm:col-span-2">Description<textarea name="description" value={form.description} onChange={change} className={fieldClass} rows={3} placeholder="What kind of services belong here?" required /></label><div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={saving} className="rounded-xl bg-[#214e41] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173b30] disabled:opacity-50">{saving ? "Saving…" : editingId ? "Save changes" : "Create category"}</button><button type="button" onClick={closeForm} className="rounded-xl border border-[#dfe4db] px-6 py-3 text-sm font-semibold hover:bg-[#f4f5f0]">Cancel</button></div></form></section>}
      <section className="mt-9"><div className="mb-4 flex items-end justify-between"><div><h2 className="text-xl font-semibold">Your categories</h2><p className="mt-1 text-sm text-[#818980]">Inactive categories stay visible here for reference.</p></div><Link to="/admin/services" className="text-sm font-semibold text-[#214e41] underline underline-offset-4">View services</Link></div>
        {loading ? <div className="rounded-3xl border border-[#e5e7df] bg-[#fffefa] p-12 text-center text-sm text-[#718078]">Loading categories…</div> : categories.length === 0 ? <div className="rounded-3xl border border-dashed border-[#d9dfd6] bg-[#fffefa] p-12 text-center"><Tag size={34} className="mx-auto text-[#829579]" /><h3 className="mt-4 font-semibold">Start with a category</h3><p className="mt-2 text-sm text-[#778078]">Create a category before adding services to your catalogue.</p></div> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{categories.map((category) => <article key={category._id} className="rounded-[1.5rem] border border-[#e5e5da] bg-[#fffefa] p-5"><div className="flex items-start justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf2e9] text-[#426b55]"><Tag size={20} /></span><span className={`rounded-full px-3 py-1 text-xs font-semibold ${category.isActive === false ? "bg-[#f0f1ed] text-[#68736b]" : "bg-[#e8eee5] text-[#285b3b]"}`}>{category.isActive === false ? "Inactive" : "Active"}</span></div><h3 className="mt-5 text-lg font-semibold">{category.name}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-[#778078]">{category.description || "No description provided."}</p><div className="mt-5 flex gap-2 border-t border-[#eeeee6] pt-4"><button type="button" onClick={() => openEdit(category)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#dfe4db] px-3 py-2.5 text-sm font-semibold hover:bg-[#f4f5f0]"><Pencil size={15} /> Edit</button>{category.isActive !== false && <button type="button" onClick={() => deactivate(category)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#ead7d1] px-3 py-2.5 text-sm font-semibold text-[#a04f42] hover:bg-[#fbefec]"><Archive size={15} /> Deactivate</button>}</div></article>)}</div>}
      </section>
    </main>
  </div>;
}
