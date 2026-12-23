'use client';

import AdminShell from '@/components/admin/AdminShell';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, ChevronDown, Clock3, Dog, Mail, PawPrint, Phone, RefreshCw, Search, Users, X } from 'lucide-react';
import type { Enquiry } from '@/types/enquiry';
import type { Service } from '@/types/service';

type Customer = { key: string; name: string; phone: string; email: string; enquiries: Enquiry[]; pets: { name: string; type: string }[]; latestDate: string };
type SortMode = 'name' | 'latest';

function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'C'; }
function dateValue(value: string) { const parsed = new Date(value); return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime(); }
function displayDate(value: string) { if (!value) return 'Date unavailable'; const parsed = new Date(value); return Number.isNaN(parsed.getTime()) ? value : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(parsed); }
function statusStyle(status: string) { return status === 'Confirmed' ? 'bg-blue-50 text-blue-800' : status === 'Completed' ? 'bg-emerald-50 text-emerald-800' : status === 'Cancelled' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-800'; }

function StatCard({ title, value, detail, icon: Icon, tone }: { title: string; value: number | string; detail: string; icon: typeof Users; tone: string }) {
  return <article className="group rounded-2xl border border-[#E7EAF0] bg-white p-5 shadow-[0_2px_12px_rgba(16,24,40,.035)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_25px_rgba(16,34,70,.08)]"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{title}</p><p className="mt-3 text-3xl font-semibold tracking-tight text-[#17233D]">{value}</p></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon size={19}/></span></div><p className="mt-2 text-xs text-slate-500">{detail}</p></article>;
}

function CustomerCard({ customer, serviceNames, onOpen }: { customer: Customer; serviceNames: Map<string, string>; onOpen: (customer: Customer) => void }) {
  const pets = customer.pets.map(pet => [pet.name, pet.type].filter(Boolean).join(' · ')).filter(Boolean);
  const latest = customer.enquiries[0];
  return <button onClick={() => onOpen(customer)} className="group flex h-full w-full flex-col rounded-[22px] border border-[#E3E7EF] bg-white p-5 text-left shadow-[0_5px_18px_rgba(16,34,70,.055)] transition duration-200 hover:-translate-y-1 hover:border-[#C4D1EF] hover:shadow-[0_18px_40px_rgba(8,35,91,.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-6">
    <div className="flex items-start gap-3.5"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#EFEFFF] text-sm font-bold text-primary ring-1 ring-inset ring-blue-100">{initials(customer.name)}</span><div className="min-w-0 flex-1"><h2 className="truncate text-lg font-semibold leading-tight text-[#17233D]">{customer.name}</h2><p className="mt-1 text-xs text-slate-500">{customer.enquiries.length} booking{customer.enquiries.length === 1 ? '' : 's'}</p></div><span className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition group-hover:bg-[#F3F5F9] group-hover:text-primary"><ChevronDown size={17}/></span></div>
    <div className="mt-5 space-y-2.5 text-sm"><p className="flex min-w-0 items-center gap-2 text-[#526078]"><Phone size={15} className="shrink-0 text-primary"/><span className="truncate">{customer.phone || 'Phone unavailable'}</span></p>{customer.email && <p className="flex min-w-0 items-center gap-2 text-[#526078]"><Mail size={15} className="shrink-0 text-primary"/><span className="truncate">{customer.email}</span></p>}</div>
    <div className="mt-5 grid gap-2.5 border-t border-[#F0F2F6] pt-4 text-xs"><div className="flex items-start gap-2 text-[#526078]"><PawPrint size={14} className="mt-0.5 shrink-0 text-primary"/><span className="line-clamp-2">{pets.length ? pets.join(', ') : 'Pet details unavailable'}</span></div><div className="flex items-center gap-2 text-[#526078]"><CalendarDays size={14} className="shrink-0 text-primary"/><span>Most recent: {displayDate(customer.latestDate)}</span></div></div>
    {latest && <div className="mt-auto flex items-center justify-between gap-3 pt-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle(latest.status)}`}>{latest.status || 'Pending'}</span><span className="max-w-[55%] truncate text-right text-[11px] text-slate-500">{serviceNames.get(latest.service_id) || latest.service_id || 'Service unavailable'}</span></div>}
  </button>;
}
const MemoCustomerCard = memo(CustomerCard);

export default function CustomersPage() {
  const [data, setData] = useState<Enquiry[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [historyFilter, setHistoryFilter] = useState('All customers');
  const [sort, setSort] = useState<SortMode>('latest');
  const [selected, setSelected] = useState<Customer | null>(null);
  const router = useRouter();
  const openCustomer = useCallback((customer: Customer) => setSelected(customer), []);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/dashboard', { cache: 'no-store' });
      const result = await response.json();
      if (response.status === 401) { router.replace('/admin/login'); return; }
      if (!response.ok) throw new Error(result.error || 'Could not load customers.');
      setData(Array.isArray(result.enquiries) ? result.enquiries : []);
      setServices(Array.isArray(result.services) ? result.services : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load customers.');
    } finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void load(); }, [load]);

  const serviceNames = useMemo(() => new Map(services.map(service => [service.service_id, service.service_name])), [services]);
  const allCustomers = useMemo(() => {
    const map = new Map<string, Customer>();
    for (const enquiry of data) {
      const email = enquiry.email.trim().toLowerCase();
      const phone = enquiry.phone.replace(/[^\d+]/g, '');
      const key = email ? `email:${email}` : phone ? `phone:${phone}` : `name:${enquiry.customer_name.trim().toLowerCase()}`;
      if (key === 'name:') continue;
      const current = map.get(key) || { key, name: enquiry.customer_name || 'Customer', phone: enquiry.phone, email: enquiry.email, enquiries: [], pets: [], latestDate: '' };
      if (!current.phone && enquiry.phone) current.phone = enquiry.phone;
      if (!current.email && enquiry.email) current.email = enquiry.email;
      current.enquiries.push(enquiry);
      if (enquiry.pet_name || enquiry.pet_type) {
        const petKey = `${enquiry.pet_name.trim().toLowerCase()}|${enquiry.pet_type.trim().toLowerCase()}`;
        if (!current.pets.some(pet => `${pet.name.trim().toLowerCase()}|${pet.type.trim().toLowerCase()}` === petKey)) current.pets.push({ name: enquiry.pet_name, type: enquiry.pet_type });
      }
      map.set(key, current);
    }
    return [...map.values()].map(customer => {
      const enquiries = [...customer.enquiries].sort((a, b) => dateValue(b.preferred_date) - dateValue(a.preferred_date));
      return { ...customer, enquiries, latestDate: enquiries[0]?.preferred_date || '' };
    });
  }, [data]);

  const searchIndex = useMemo(() => new Map(allCustomers.map(customer => [customer.key, [customer.name, customer.phone, customer.email].join(' ').toLowerCase()])), [allCustomers]);
  const customers = useMemo(() => {
    const term = query.trim().toLowerCase();
    return allCustomers.filter(customer =>
      (historyFilter === 'All customers' || (historyFilter === 'Returning customers' ? customer.enquiries.length > 1 : customer.enquiries.length === 1)) &&
      (!term || searchIndex.get(customer.key)?.includes(term))
    ).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : dateValue(b.latestDate) - dateValue(a.latestDate));
  }, [allCustomers, query, historyFilter, sort, searchIndex]);

  const totalBookings = data.length;
  const newCustomers = allCustomers.filter(customer => customer.enquiries.length === 1).length;
  const returningCustomers = allCustomers.filter(customer => customer.enquiries.length > 1).length;
  const clearFilters = () => { setQuery(''); setHistoryFilter('All customers'); setSort('latest'); };

  return <AdminShell>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-primary">Customer relationships</p><h1 className="text-3xl font-semibold tracking-tight text-[#14213B] sm:text-[34px]">Customer directory</h1><p className="mt-2 text-sm text-slate-500">A clear view of your customers and their booking history.</p></div><button onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#E0E5ED] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#39445A] shadow-sm hover:border-primary/40 disabled:opacity-60"><RefreshCw size={15} className={loading ? 'animate-spin' : ''}/>Refresh</button></div>
    {error && <div role="alert" className="notice notice-error mb-5 flex items-center justify-between gap-3 text-sm"><span>{error}</span><button className="font-semibold underline" onClick={() => void load()}>Retry</button></div>}

    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
      { title: 'Total customers', value: loading ? '—' : allCustomers.length, detail: 'Distinct customer records', icon: Users, tone: 'bg-blue-50 text-primary' },
      { title: 'Total bookings', value: loading ? '—' : totalBookings, detail: 'Recorded enquiries', icon: CalendarDays, tone: 'bg-violet-50 text-violet-700' },
      { title: 'New customers', value: loading ? '—' : newCustomers, detail: 'One booking on record', icon: PawPrint, tone: 'bg-amber-50 text-amber-700' },
      { title: 'Returning customers', value: loading ? '—' : returningCustomers, detail: 'More than one booking', icon: RefreshCw, tone: 'bg-emerald-50 text-emerald-700' },
    ].map(item => <StatCard key={item.title} {...item}/>)}</div>

    <section className="mb-6 rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_2px_12px_rgba(16,24,40,.035)] sm:p-5"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_210px_210px_auto]">
      <label className="relative block w-full"><span className="sr-only">Search customers</span><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input className="control search-control h-11 text-sm" placeholder="Search by name or phone…" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <select aria-label="Filter customers by booking history" className="control h-11 text-sm" value={historyFilter} onChange={event => setHistoryFilter(event.target.value)}><option>All customers</option><option>New customers</option><option>Returning customers</option></select>
      <select aria-label="Sort customers" className="control h-11 text-sm" value={sort} onChange={event => setSort(event.target.value as SortMode)}><option value="latest">Latest booking</option><option value="name">Customer name A–Z</option></select>
      <button onClick={clearFilters} className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E0E5ED] px-4 text-sm font-semibold text-[#526078] hover:border-primary/40 hover:text-primary">Clear filters</button>
    </div><p className="mt-3 text-xs text-slate-500">{loading ? 'Loading customer records…' : `Showing ${customers.length} of ${allCustomers.length} customers`}</p></section>

    {loading ? <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="animate-pulse rounded-[22px] border border-[#E7EAF0] bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><div className="h-12 w-12 rounded-2xl bg-slate-100"/><div className="flex-1"><div className="h-4 w-1/2 rounded bg-slate-100"/><div className="mt-2 h-3 w-1/3 rounded bg-slate-100"/></div></div><div className="mt-6 h-20 rounded-xl bg-slate-100"/><div className="mt-4 h-12 rounded-xl bg-slate-100"/></div>)}</div>
      : customers.length ? <div className="grid items-stretch gap-5 sm:grid-cols-2 2xl:grid-cols-3">{customers.map(customer => <MemoCustomerCard key={customer.key} customer={customer} serviceNames={serviceNames} onOpen={openCustomer}/>)}</div>
      : <div className="rounded-2xl border border-dashed border-[#D7DDEA] bg-white px-6 py-14 text-center shadow-sm"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#EFEFFF] text-primary"><Users size={22}/></span><h2 className="mt-4 text-xl text-[#17233D]">{allCustomers.length ? 'No matching customers' : 'Your customer list is ready to grow'}</h2><p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{allCustomers.length ? 'Try a different search or booking history filter.' : 'Customers will appear here after booking enquiries are submitted.'}</p>{allCustomers.length > 0 && <button className="mt-4 text-sm font-semibold text-primary hover:underline" onClick={clearFilters}>Clear filters</button>}</div>}

    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09142B]/50 p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}><section role="dialog" aria-modal="true" aria-labelledby="customer-detail-title" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/50 bg-white p-5 shadow-2xl sm:p-7"><header className="mb-6 flex items-start gap-4"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#EFEFFF] text-lg font-bold text-primary">{initials(selected.name)}</span><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Customer profile</p><h2 id="customer-detail-title" className="mt-1 text-2xl text-[#17233D]">{selected.name}</h2><p className="mt-1 text-sm text-slate-500">{selected.enquiries.length} booking{selected.enquiries.length === 1 ? '' : 's'} on record</p></div><button aria-label="Close customer details" onClick={() => setSelected(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border hover:bg-slate-50"><X size={17}/></button></header>
      <div className="mb-6 grid gap-3 sm:grid-cols-2"><div className="flex items-center gap-3 rounded-xl bg-[#F7F8FC] p-3.5"><span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-primary shadow-sm"><Phone size={16}/></span><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Phone</p><p className="mt-1 text-sm font-semibold text-[#27334B]">{selected.phone || 'Not provided'}</p></div></div><div className="flex items-center gap-3 rounded-xl bg-[#F7F8FC] p-3.5"><span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-primary shadow-sm"><Mail size={16}/></span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Email</p><p className="mt-1 truncate text-sm font-semibold text-[#27334B]">{selected.email || 'Not provided'}</p></div></div><div className="flex items-start gap-3 rounded-xl bg-[#F7F8FC] p-3.5 sm:col-span-2"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-primary shadow-sm"><Dog size={16}/></span><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Pets</p><p className="mt-1 text-sm font-semibold text-[#27334B]">{selected.pets.length ? selected.pets.map(pet => [pet.name, pet.type].filter(Boolean).join(' · ')).join(', ') : 'Pet details unavailable'}</p></div></div></div>
      <div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-semibold text-[#17233D]">Booking history</h3><span className="text-xs text-slate-500">{selected.enquiries.length} records</span></div><div className="space-y-3">{selected.enquiries.map((enquiry, index) => <article key={enquiry.enquiry_id || `${enquiry.preferred_date}-${index}`} className="rounded-xl border border-[#E7EAF0] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-mono text-[10px] text-primary">{enquiry.enquiry_id}</p><p className="mt-1 font-semibold text-[#27334B]">{serviceNames.get(enquiry.service_id) || enquiry.service_id || 'Service unavailable'}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle(enquiry.status)}`}>{enquiry.status || 'Pending'}</span></div><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><CalendarDays size={13} className="text-primary"/>{displayDate(enquiry.preferred_date)}</span><span className="inline-flex items-center gap-1.5"><Clock3 size={13} className="text-primary"/>{enquiry.preferred_time || 'Time unavailable'}</span><span className="inline-flex items-center gap-1.5"><PawPrint size={13} className="text-primary"/>{[enquiry.pet_name, enquiry.pet_type].filter(Boolean).join(' · ') || 'Pet unavailable'}</span></div>{enquiry.message && <p className="mt-3 border-t border-[#F0F2F6] pt-3 text-xs leading-relaxed text-slate-500">{enquiry.message}</p>}</article>)}</div>
    </section></div>}
  </AdminShell>;
}
