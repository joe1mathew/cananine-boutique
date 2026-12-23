'use client';

import AdminShell from '@/components/admin/AdminShell';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Clock3, ImageOff, LoaderCircle, Plus, Search, Scissors, Trash2, X } from 'lucide-react';
import type { Service } from '@/types/service';

const blank = { service_id: '', service_name: '', category: '', description: '', price: '', duration: '', image_url: '', status: 'Active' };
type ServiceForm = typeof blank;
type SortMode = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

function ServiceImage({ service }: { service: Service }) {
  const [failed, setFailed] = useState(false);
  const remoteHost = (() => { try { return new URL(service.image_url).hostname; } catch { return ''; } })();
  return <div className="group/image relative h-52 overflow-hidden bg-gradient-to-br from-[#dce7ff] via-[#eef2ff] to-[#fdf3c5] sm:h-56">
    {service.image_url && !failed ? <Image src={service.image_url} alt={service.service_name} fill unoptimized={!['images.openai.com', 'lh3.googleusercontent.com'].includes(remoteHost)} sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover transition-transform duration-700 ease-out group-hover/image:scale-[1.06]" onError={() => setFailed(true)}/> : <div className="grid h-full place-items-center text-primary"><span className="grid h-16 w-16 place-items-center rounded-full border border-white/70 bg-white/70 text-slate-400 shadow-sm"><ImageOff size={25}/></span></div>}
    <div className="absolute inset-0 bg-gradient-to-t from-[#07152f]/70 via-transparent to-[#07152f]/10" aria-hidden="true"/>
    <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#14213b] shadow-sm">{service.category || 'Uncategorized'}</span>
    <span className={`absolute right-4 top-4 rounded-full border px-2.5 py-1 text-[10px] font-bold shadow-sm ${String(service.status).toLowerCase() === 'active' ? 'border-emerald-100 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white/95 text-slate-600'}`}>{service.status || 'Inactive'}</span>
    <span className="absolute bottom-4 left-4 font-mono text-xs font-medium tracking-wide text-white/90">{service.service_id}</span>
  </div>;
}

function ServiceSkeleton() {
  return <div className="overflow-hidden rounded-[22px] border border-[#e7eaf0] bg-white shadow-sm"><div className="h-52 animate-pulse bg-gradient-to-br from-[#e6eaf2] to-[#f4f5f8] sm:h-56"/><div className="p-5"><div className="h-6 w-2/3 animate-pulse rounded bg-slate-100"/><div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-100"/><div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-slate-100"/><div className="mt-6 flex justify-between border-t pt-4"><div className="h-8 w-24 animate-pulse rounded bg-slate-100"/><div className="h-5 w-16 animate-pulse rounded bg-slate-100"/></div><div className="mt-5 h-10 animate-pulse rounded-xl bg-[#e9eefb]"/></div></div>;
}

export default function ServicesAdmin() {
  const [data, setData] = useState<Service[]>([]);
  const [form, setForm] = useState<ServiceForm>(blank);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [status, setStatus] = useState('All statuses');
  const [sort, setSort] = useState<SortMode>('name-asc');
  const router = useRouter();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/services', { cache: 'no-store' });
      const result = await response.json();
      if (response.status === 401) { router.replace('/admin/login'); return; }
      if (!response.ok) throw new Error(result.error || 'Could not load services.');
      setData(Array.isArray(result.services) ? result.services : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load services.');
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => { void load(); }, [load]);

  const categories = useMemo(() => [...new Set(data.map(item => item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [data]);
  const activeCount = data.filter(item => String(item.status).toLowerCase() === 'active').length;
  const searchIndex = useMemo(() => new Map(data.map(item => [item.service_id, [item.service_name, item.category, item.description, item.service_id].join(' ').toLowerCase()])), [data]);
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.filter(item =>
      (category === 'All categories' || item.category === category) &&
      (status === 'All statuses' || (status === 'Active' ? String(item.status).toLowerCase() === 'active' : String(item.status).toLowerCase() !== 'active')) &&
      (!term || searchIndex.get(item.service_id)?.includes(term))
    ).sort((a, b) => {
      if (sort === 'price-asc') return Number(a.price) - Number(b.price);
      if (sort === 'price-desc') return Number(b.price) - Number(a.price);
      const result = a.service_name.localeCompare(b.service_name);
      return sort === 'name-desc' ? -result : result;
    });
  }, [data, category, status, query, sort, searchIndex]);

  function openAdd() { setForm(blank); setError(''); setNotice(''); setModalOpen(true); }
  function openEdit(service: Service) {
    setForm({ service_id: service.service_id, service_name: service.service_name, category: service.category, description: service.description, price: String(service.price), duration: service.duration, image_url: service.image_url, status: String(service.status).toLowerCase() === 'inactive' ? 'Inactive' : 'Active' });
    setError(''); setNotice(''); setModalOpen(true);
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(''); setNotice('');
    const price = Number(form.price);
    if (!Number.isFinite(price) || price < 0) { setError('Enter a valid price of zero or more.'); return; }
    if (form.image_url.trim()) {
      try { const parsed = new URL(form.image_url); if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error(); }
      catch { setError('Enter a valid image URL starting with http:// or https://.'); return; }
    }
    setBusy(true);
    try {
      const response = await fetch('/api/admin/services', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, service_name: form.service_name.trim(), category: form.category.trim(), description: form.description.trim(), price, duration: form.duration.trim(), image_url: form.image_url.trim() }) });
      const result = await response.json();
      if (response.status === 401) { router.replace('/admin/login'); return; }
      if (!response.ok) throw new Error(result.error || 'Could not save service.');
      const editing = Boolean(form.service_id);
      if (editing) {
        setData(current => current.map(item => item.service_id === form.service_id ? { ...item, ...form, price, service_name: form.service_name.trim(), category: form.category.trim(), description: form.description.trim(), duration: form.duration.trim(), image_url: form.image_url.trim() } : item));
      }
      setModalOpen(false);
      setNotice(editing ? 'Service updated successfully.' : 'Service added successfully.');
      if (!editing) await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save service.');
    } finally {
      setBusy(false);
    }
  }
  async function remove(service: Service) {
    if (!window.confirm(`Delete service “${service.service_name}”? This cannot be undone.`)) return;
    setDeleting(service.service_id); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/services', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service_id: service.service_id }) });
      const result = await response.json();
      if (response.status === 401) { router.replace('/admin/login'); return; }
      if (!response.ok) throw new Error(result.error || 'Could not delete service.');
      setData(current => current.filter(item => item.service_id !== service.service_id));
      setNotice('Service deleted successfully.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not delete service.');
    } finally {
      setDeleting('');
    }
  }

  return <AdminShell>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-primary">Service catalogue</p><h1 className="text-3xl font-semibold tracking-tight text-[#14213B] sm:text-[34px]">Services Management</h1><p className="mt-2 text-sm text-slate-500">Manage your pet care services.</p></div>
      <button onClick={openAdd} className="btn btn-primary"><Plus size={17}/>Add New Service</button>
    </div>
    <div className="mb-6 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_2px_12px_rgba(16,24,40,.035)]"><p className="text-xs font-medium text-slate-500">Total services</p><p className="mt-1 text-2xl font-semibold text-[#17233D]">{loading ? '—' : data.length}</p></div><div className="rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_2px_12px_rgba(16,24,40,.035)]"><p className="text-xs font-medium text-slate-500">Active services</p><p className="mt-1 text-2xl font-semibold text-emerald-700">{loading ? '—' : activeCount}</p></div></div>
    {error && !modalOpen && <div role="alert" className="notice notice-error mb-5 flex items-center justify-between gap-3 text-sm"><span>{error}</span><button className="font-semibold underline" onClick={() => void load()}>Retry</button></div>}
    {notice && <div role="status" className="notice mb-5 flex items-center gap-2 text-sm"><Check size={16}/>{notice}</div>}

    <section className="mb-6 rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_2px_12px_rgba(16,24,40,.035)] sm:p-5"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <label className="relative block w-full sm:col-span-2 xl:col-span-1"><span className="sr-only">Search services</span><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input className="control search-control h-11 text-sm" placeholder="Search services…" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <select aria-label="Filter by category" className="control h-11 text-sm" value={category} onChange={event => setCategory(event.target.value)}><option>All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select>
      <select aria-label="Filter by status" className="control h-11 text-sm" value={status} onChange={event => setStatus(event.target.value)}><option>All statuses</option><option>Active</option><option>Inactive</option></select>
      <select aria-label="Sort services" className="control h-11 text-sm" value={sort} onChange={event => setSort(event.target.value as SortMode)}><option value="name-asc">Name: A to Z</option><option value="name-desc">Name: Z to A</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select>
    </div></section>

    {loading ? <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <ServiceSkeleton key={index}/>)}</div>
      : error && data.length === 0 ? <div className="rounded-2xl border border-[#E7EAF0] bg-white p-8 text-center shadow-sm"><p className="mb-4 text-sm text-slate-600">{error}</p><button onClick={() => void load()} className="btn btn-primary">Try again</button></div>
      : visible.length ? <div className="grid items-stretch gap-5 sm:grid-cols-2 2xl:grid-cols-3">{visible.map(service => <article key={service.service_id} className="group flex h-full min-h-[440px] flex-col overflow-hidden rounded-[22px] border border-[#e3e7ef] bg-white shadow-[0_5px_18px_rgba(16,34,70,.055)] transition duration-200 hover:-translate-y-1 hover:border-[#c4d1ef] hover:shadow-[0_18px_40px_rgba(8,35,91,.12)]"><ServiceImage service={service}/><div className="flex flex-1 flex-col p-5 sm:p-6"><h2 className="text-[22px] leading-tight text-[#17233d]">{service.service_name}</h2><p className="mt-2 line-clamp-3 min-h-[3.75rem] text-sm leading-5 text-[#687184]">{service.description || 'Description not provided.'}</p><div className="mt-auto flex items-end justify-between gap-3 border-t border-[#edf0f5] pt-4"><div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#8992a3]">Price</p><p className="mt-0.5 text-2xl font-semibold tracking-tight text-[#13203a]">₹{Number(service.price).toLocaleString('en-IN')}</p></div><div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#687184]"><Clock3 size={14} className="shrink-0 text-primary"/>{service.duration || 'Duration unavailable'}</div></div><div className="mt-5 flex gap-2"><button onClick={() => openEdit(service)} className="btn btn-primary h-10 flex-1 px-3 text-xs">Edit Service</button><button disabled={Boolean(deleting)} onClick={() => void remove(service)} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60">{deleting === service.service_id ? <LoaderCircle size={15} className="animate-spin"/> : <Trash2 size={15}/>}<span className="hidden xs:inline">Delete</span></button></div></div></article>)}</div>
      : <div className="rounded-2xl border border-dashed border-[#D7DDEA] bg-white px-6 py-14 text-center shadow-sm"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#EFEFFF] text-primary"><Scissors size={22}/></span><h2 className="mt-4 text-xl text-[#17233D]">{data.length ? 'No matching services' : 'No services have been added'}</h2><p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{data.length ? 'Try changing the search or filters to find the service you need.' : 'Add a service to start building your care catalogue.'}</p>{data.length > 0 ? <button className="mt-4 text-sm font-semibold text-primary hover:underline" onClick={() => { setQuery(''); setCategory('All categories'); setStatus('All statuses'); }}>Clear filters</button> : <button onClick={openAdd} className="btn btn-primary mt-5"><Plus size={16}/>Add New Service</button>}</div>}

    {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09142B]/55 p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setModalOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="service-dialog-title" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/50 bg-white p-5 shadow-2xl sm:p-7"><div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Service details</p><h2 id="service-dialog-title" className="mt-1 text-2xl text-[#17233D]">{form.service_id ? 'Edit service' : 'Add new service'}</h2><p className="mt-1 text-sm text-slate-500">Keep your care catalogue accurate and welcoming.</p></div><button disabled={busy} aria-label="Close service form" onClick={() => setModalOpen(false)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border hover:bg-slate-50 disabled:opacity-50"><X size={17}/></button></div>{error && <div role="alert" className="notice notice-error mb-4 text-sm">{error}</div>}<form onSubmit={save} className="grid gap-4 sm:grid-cols-2"><label className="field sm:col-span-2"><span>Service Name</span><input autoFocus required maxLength={100} className="control" value={form.service_name} onChange={event => setForm(current => ({ ...current, service_name: event.target.value }))}/></label><label className="field"><span>Category</span><input required list="service-categories" className="control" placeholder="e.g. Grooming" value={form.category} onChange={event => setForm(current => ({ ...current, category: event.target.value }))}/><datalist id="service-categories">{categories.map(item => <option key={item} value={item}/>)}</datalist></label><label className="field"><span>Status</span><select className="control" value={form.status} onChange={event => setForm(current => ({ ...current, status: event.target.value }))}><option>Active</option><option>Inactive</option></select></label><label className="field sm:col-span-2"><span>Description</span><textarea required maxLength={1000} rows={3} className="control" value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))}/></label><label className="field"><span>Price (₹)</span><input required type="number" min="0" step="any" inputMode="decimal" className="control" value={form.price} onChange={event => setForm(current => ({ ...current, price: event.target.value }))}/></label><label className="field"><span>Duration</span><input required className="control" placeholder="e.g. 45 minutes" value={form.duration} onChange={event => setForm(current => ({ ...current, duration: event.target.value }))}/></label><label className="field sm:col-span-2"><span>Image URL <span className="font-normal text-slate-400">(optional)</span></span><input type="url" className="control" placeholder="https://…" value={form.image_url} onChange={event => setForm(current => ({ ...current, image_url: event.target.value }))}/></label><div className="mt-2 flex flex-col-reverse gap-2 border-t border-[#F0F2F6] pt-4 sm:col-span-2 sm:flex-row sm:justify-end"><button type="button" disabled={busy} onClick={() => setModalOpen(false)} className="btn border border-[#E0E5ED] bg-white text-[#39445A]">Cancel</button><button disabled={busy} className="btn btn-primary min-w-36">{busy ? <><LoaderCircle size={16} className="animate-spin"/>{form.service_id ? 'Saving…' : 'Adding…'}</> : form.service_id ? 'Save Changes' : 'Add Service'}</button></div></form></section></div>}
  </AdminShell>;
}
