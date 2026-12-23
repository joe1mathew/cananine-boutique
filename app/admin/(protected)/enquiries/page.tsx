'use client';

import AdminShell from '@/components/admin/AdminShell';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Dog, Eye, LoaderCircle, PawPrint, Phone, Search, Scissors, X } from 'lucide-react';
import type { Enquiry } from '@/types/enquiry';
import type { Service } from '@/types/service';

const statuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const pageSize = 12;
const statusStyle: Record<string, string> = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-800',
  Confirmed: 'border-blue-200 bg-blue-50 text-blue-800',
  Completed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Cancelled: 'border-rose-200 bg-rose-50 text-rose-800',
};
const actions: Record<string, { label: string; status: string; style: string }[]> = {
  Pending: [
    { label: 'Confirm Booking', status: 'Confirmed', style: 'bg-primary text-white hover:bg-blue-800' },
    { label: 'Cancel Booking', status: 'Cancelled', style: 'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50' },
  ],
  Confirmed: [
    { label: 'Mark as Completed', status: 'Completed', style: 'bg-emerald-600 text-white hover:bg-emerald-700' },
    { label: 'Cancel Booking', status: 'Cancelled', style: 'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50' },
  ],
  Completed: [],
  Cancelled: [],
};

function displayDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'C';
}
function creationDate(enquiry: Enquiry) {
  const record = enquiry as Enquiry & { created_at?: string; created_date?: string; timestamp?: string; date_created?: string };
  return record.created_at || record.created_date || record.timestamp || record.date_created || '';
}

function Detail({ icon: Icon, label, value }: { icon: typeof PawPrint; label: string; value: string }) {
  return <div className="flex min-w-0 items-start gap-3 rounded-xl bg-[#F7F8FC] p-3.5">
    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-primary shadow-sm"><Icon size={16} /></span>
    <div className="min-w-0"><dt className="text-[10px] font-bold uppercase tracking-[.12em] text-slate-400">{label}</dt><dd className="mt-1 truncate text-sm font-semibold text-[#27334B]">{value || '—'}</dd></div>
  </div>;
}

export default function EnquiriesAdmin() {
  const [data, setData] = useState<Enquiry[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const router = useRouter();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [enquiryResponse, serviceResponse] = await Promise.all([
        fetch('/api/admin/enquiries', { cache: 'no-store' }),
        fetch('/api/services', { cache: 'force-cache' }),
      ]);
      const [enquiryResult, serviceResult] = await Promise.all([enquiryResponse.json(), serviceResponse.json()]);
      if (enquiryResponse.status === 401) { router.replace('/admin/login'); return; }
      if (!enquiryResponse.ok) throw new Error(enquiryResult.error || 'Could not load enquiries.');
      setData(Array.isArray(enquiryResult.enquiries) ? enquiryResult.enquiries : []);
      setServices(Array.isArray(serviceResult.services) ? serviceResult.services : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => { void load(); }, [load]);

  const serviceNames = useMemo(() => new Map(services.map(service => [service.service_id, service.service_name])), [services]);
  const searchIndex = useMemo(() => new Map(data.map(item => [item, [item.enquiry_id, item.customer_name, item.phone, item.email, item.pet_name, item.pet_type, item.service_id, serviceNames.get(item.service_id) || ''].join(' ').toLowerCase()])), [data, serviceNames]);
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return data.filter(item => (status === 'All' || item.status === status) &&
      (!term || searchIndex.get(item)?.includes(term)));
  }, [data, status, search, searchIndex]);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => setPage(1), [search, status]);

  async function update(id: string, nextStatus: string) {
    if (updating) return;
    setUpdating(id);
    setError('');
    try {
      const response = await fetch('/api/admin/enquiries', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enquiry_id: id, status: nextStatus }),
      });
      const result = await response.json();
      if (response.status === 401) { router.replace('/admin/login'); return; }
      if (!response.ok) throw new Error(result.error || 'Status update failed.');
      setData(current => current.map(item => item.enquiry_id === id ? { ...item, status: nextStatus } : item));
      setSelected(current => current?.enquiry_id === id ? { ...current, status: nextStatus } : current);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Status update failed.');
    } finally {
      setUpdating('');
    }
  }

  return <AdminShell>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-primary">Booking management</p><h1 className="text-3xl font-semibold tracking-tight text-[#14213B] sm:text-[34px]">Enquiries</h1><p className="mt-2 text-sm text-slate-500">Every request, thoughtfully organized for your care team.</p></div>
      <div className="rounded-xl border border-[#E7EAF0] bg-white px-4 py-2.5 text-sm shadow-sm"><span className="font-semibold text-[#17233D]">{loading ? '…' : rows.length}</span><span className="ml-1.5 text-slate-500">{status === 'All' ? 'total enquiries' : `${status.toLowerCase()} enquiries`}</span></div>
    </div>
    {error && <div role="alert" className="notice notice-error mb-5 flex items-center justify-between gap-3 text-sm"><span>{error}</span><button className="font-semibold underline" onClick={() => void load()}>Retry</button></div>}

    <section className="mb-6 rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_2px_12px_rgba(16,24,40,.035)] sm:p-5">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
        <label className="relative block w-full"><span className="sr-only">Search enquiries</span><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input className="control search-control h-11 text-sm" placeholder="Search customer, pet, phone or service…" value={search} onChange={event => setSearch(event.target.value)}/></label>
        <label className="relative"><span className="sr-only">Filter by booking status</span><select className="control h-11 text-sm" value={status} onChange={event => setStatus(event.target.value)}><option>All</option>{statuses.map(item => <option key={item}>{item}</option>)}</select></label>
      </div>
    </section>

    {loading ? <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="animate-pulse rounded-2xl border border-[#E7EAF0] bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><div className="h-12 w-12 rounded-2xl bg-slate-100"/><div className="flex-1"><div className="h-4 w-1/2 rounded bg-slate-100"/><div className="mt-2 h-3 w-1/3 rounded bg-slate-100"/></div><div className="h-6 w-20 rounded-full bg-slate-100"/></div><div className="mt-6 grid grid-cols-2 gap-3">{[1,2,3,4].map(item => <div key={item} className="h-[60px] rounded-xl bg-slate-100"/>)}</div><div className="mt-5 h-9 rounded-lg bg-slate-100"/></div>)}</div>
      : visible.length ? <div className="grid items-stretch gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {visible.map(item => {
          const currentStatus = statuses.includes(item.status) ? item.status : 'Pending';
          const created = creationDate(item);
          const relevantActions = actions[currentStatus] || [];
          return <article key={item.enquiry_id} className="group flex h-full flex-col rounded-2xl border border-[#E7EAF0] bg-white p-5 shadow-[0_2px_12px_rgba(16,24,40,.035)] transition duration-200 hover:-translate-y-1 hover:border-[#C9D6F1] hover:shadow-[0_14px_34px_rgba(16,34,70,.10)] sm:p-6">
            <header className="flex items-start gap-3.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#EFEFFF] text-sm font-bold text-primary ring-1 ring-inset ring-blue-100">{initials(item.customer_name)}</span>
              <div className="min-w-0 flex-1"><h2 className="truncate text-lg font-semibold leading-tight text-[#17233D]">{item.customer_name || 'Customer'}</h2><p className="mt-1 truncate font-mono text-[10px] text-slate-400">{item.enquiry_id}</p></div>
              <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusStyle[currentStatus]}`}>{item.status || 'Pending'}</span>
            </header>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Detail icon={PawPrint} label="Pet" value={[item.pet_name, item.pet_type].filter(Boolean).join(' · ')}/>
              <Detail icon={Scissors} label="Service" value={serviceNames.get(item.service_id) || item.service_id}/>
              <Detail icon={CalendarDays} label="Booking date" value={displayDate(item.preferred_date)}/>
              <Detail icon={Clock3} label="Preferred time" value={item.preferred_time}/>
              <Detail icon={Phone} label="Phone" value={item.phone}/>
              {created && <Detail icon={Dog} label="Enquiry received" value={displayDate(created)}/>}
            </div>
            {item.message && <p className="mt-3 line-clamp-2 rounded-xl border border-[#F0F2F6] px-3.5 py-3 text-xs leading-relaxed text-slate-500"><span className="font-semibold text-slate-600">Care notes: </span>{item.message}</p>}
            <footer className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#F0F2F6] pt-4 mt-5">
              <button onClick={() => setSelected(item)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E0E5ED] bg-white px-3 text-xs font-semibold text-[#39445A] hover:border-primary/40 hover:text-primary"><Eye size={14}/>View Details</button>
              {relevantActions.map(action => <button key={action.status} disabled={Boolean(updating)} onClick={() => void update(item.enquiry_id, action.status)} className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition disabled:cursor-wait disabled:opacity-60 ${action.style}`}>{updating === item.enquiry_id ? <LoaderCircle size={14} className="animate-spin"/> : action.status === 'Confirmed' ? <Check size={14}/> : action.status === 'Completed' ? <Check size={14}/> : <X size={14}/ >}{updating === item.enquiry_id ? 'Saving…' : action.label}</button>)}
            </footer>
          </article>;
        })}
      </div> : <div className="rounded-2xl border border-dashed border-[#D7DDEA] bg-white px-6 py-14 text-center shadow-sm"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#EFEFFF] text-primary"><PawPrint size={22}/></span><h2 className="mt-4 text-xl text-[#17233D]">{data.length ? 'No matching enquiries' : 'Your enquiries will appear here'}</h2><p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{data.length ? 'Try a different search or status filter to find the booking you need.' : 'New booking requests from customers will show here once they are received.'}</p>{data.length > 0 && <button className="mt-4 text-sm font-semibold text-primary hover:underline" onClick={() => { setSearch(''); setStatus('All'); }}>Clear filters</button>}</div>}

    {!loading && rows.length > 0 && <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7EAF0] bg-white px-4 py-3 text-xs text-slate-500 shadow-sm"><span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, rows.length)} of {rows.length}</span><div className="flex items-center gap-2"><button disabled={page <= 1} onClick={() => setPage(value => value - 1)} className="grid h-8 w-8 place-items-center rounded-lg border disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={16}/></button><span className="min-w-20 text-center">Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage(value => value + 1)} className="grid h-8 w-8 place-items-center rounded-lg border disabled:opacity-40" aria-label="Next page"><ChevronRight size={16}/></button></div></div>}

    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09142B]/50 p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}><section role="dialog" aria-modal="true" aria-labelledby="enquiry-detail-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/50 bg-white p-6 shadow-2xl"><div className="mb-5 flex items-start justify-between"><div><p className="font-mono text-xs text-primary">{selected.enquiry_id}</p><h2 id="enquiry-detail-title" className="mt-1 text-2xl text-[#17233D]">Enquiry details</h2></div><button aria-label="Close details" className="grid h-9 w-9 place-items-center rounded-lg border hover:bg-slate-50" onClick={() => setSelected(null)}><X size={17}/></button></div><dl className="grid gap-3 sm:grid-cols-2"><Detail icon={PawPrint} label="Customer" value={selected.customer_name}/><Detail icon={Phone} label="Phone" value={selected.phone}/><Detail icon={Dog} label="Pet" value={[selected.pet_name, selected.pet_type].filter(Boolean).join(' · ')}/><Detail icon={Scissors} label="Service" value={serviceNames.get(selected.service_id) || selected.service_id}/><Detail icon={CalendarDays} label="Booking date" value={displayDate(selected.preferred_date)}/><Detail icon={Clock3} label="Preferred time" value={selected.preferred_time}/><Detail icon={Eye} label="Email" value={selected.email}/><Detail icon={Check} label="Status" value={selected.status}/>{creationDate(selected) && <Detail icon={CalendarDays} label="Enquiry received" value={displayDate(creationDate(selected))}/>}</dl>{selected.message && <div className="mt-4 rounded-xl border border-[#E7EAF0] p-4"><p className="text-[10px] font-bold uppercase tracking-[.12em] text-slate-400">Care notes</p><p className="mt-1 text-sm leading-relaxed text-[#39445A]">{selected.message}</p></div>}<div className="mt-5 flex flex-wrap justify-end gap-2">{(actions[selected.status] || []).map(action => <button key={action.status} disabled={Boolean(updating)} onClick={() => void update(selected.enquiry_id, action.status)} className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold disabled:opacity-60 ${action.style}`}>{updating === selected.enquiry_id && <LoaderCircle size={14} className="animate-spin"/>}{action.label}</button>)}</div></section></div>}
  </AdminShell>;
}
