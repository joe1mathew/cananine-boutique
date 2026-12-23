'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Brush, ShieldCheck, Sparkles, Waves } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ServiceBookingForm from '@/components/booking/ServiceBookingForm';
import { Service } from '@/types/service';

const included = [
  { title: 'Warm Coat Wash', body: 'A gentle, coat-safe cleanse selected for your pet.', Icon: Waves },
  { title: 'Low-Noise Drying', body: 'Comfortable drying with care for temperature and noise.', Icon: Sparkles },
  { title: 'De-tangling Brush Out', body: 'A thorough brush to lift loose fur and small knots.', Icon: Brush },
  { title: 'Sanitized Studio', body: 'Fresh towels and disinfected tools for every pet.', Icon: ShieldCheck },
];

const money = (value: number | string) => `₹${Number(value).toLocaleString('en-IN')}`;

export default function ServiceDetailPage() {
  const params = useParams<{ service_id: string }>();
  const id = decodeURIComponent(params.service_id || '');
  const [service, setService] = useState<Service | null>(null);
  const [switcher, setSwitcher] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setService(null);
    fetch('/api/services', { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw Error(data.error || 'Could not load services.');
        const services: Service[] = Array.isArray(data.services) ? data.services : [];
        if (live) {
          setSwitcher(services);
          const match = services.find(item => item.service_id === id);
          if (match) setService(match);
          else setError('This service is not currently available for booking.');
        }
      })
      .catch(reason => { if (live && !controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not load service.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; controller.abort(); };
  }, [id]);

  return <>
    <Navbar />
    <main className="container flex min-h-[70vh] flex-col gap-8 py-8 lg:gap-10 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/#services" className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"><ArrowLeft size={18} />Back to all services</Link>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="service-switcher" className="text-xs font-semibold text-[#5c6070]">Inspect service:</label>
          <select id="service-switcher" aria-label="Switch service" className="control w-auto min-w-64" value={service?.service_id || id} onChange={event => { if (event.target.value) location.assign(`/services/${encodeURIComponent(event.target.value)}`); }}>
            {switcher.map(item => <option key={item.service_id} value={item.service_id}>{item.service_id} · {item.service_name} ({money(item.price)})</option>)}
          </select>
        </div>
      </div>

      {loading ? <div className="grid animate-pulse gap-8 lg:grid-cols-12"><div className="h-[620px] rounded-2xl bg-[#E8E7F3] lg:col-span-7"/><div className="h-[620px] rounded-2xl bg-[#E8E7F3] lg:col-span-5"/></div>
        : error || !service ? <div className="rounded-2xl border bg-white p-8 text-center"><h1 className="text-3xl">Service unavailable</h1><p className="my-3 text-[#5c6070]">{error || 'This service could not be found.'}</p><Link className="btn btn-primary" href="/#services">Browse services</Link></div>
          : <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col gap-8 lg:col-span-7">
              <section className="overflow-hidden rounded-2xl border border-[#c4c5d7] bg-white">
                <div className="group relative h-64 overflow-hidden bg-[#EDEDF9] sm:h-80">
                  {service.image_url ? <Image src={service.image_url} alt={`${service.service_name} at Canine Boutique`} fill priority unoptimized className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" /> : <div className="grid h-full place-items-center text-primary">canine.boutique</div>}
                </div>
                <div className="flex flex-col gap-4 p-6 lg:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="mono rounded bg-[#EFEFFF] px-2.5 py-1">{service.service_id}</span><span className="rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-semibold">{service.category}</span></div><span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-green-800">{service.status}</span></div>
                  <h1 className="text-3xl sm:text-4xl">{service.service_name}</h1>
                  <p className="text-base leading-relaxed text-[#5c6070]">{service.description}</p>
                  <div className="grid grid-cols-3 gap-4 border-t border-[#c4c5d7] pt-4">
                    <div><p className="text-xs font-semibold text-[#5c6070]">Price</p><p className="mt-1 text-2xl tabular-nums">{money(service.price)}</p></div>
                    <div><p className="text-xs font-semibold text-[#5c6070]">Duration</p><p className="mt-1 text-2xl tabular-nums">{service.duration}</p></div>
                    <div><p className="text-xs font-semibold text-[#5c6070]">Suitable for</p><p className="mt-1 text-lg">Dogs &amp; Cats</p></div>
                  </div>
                </div>
              </section>
              <section className="flex flex-col gap-5 rounded-2xl border border-[#c4c5d7] bg-white p-6 lg:p-8">
                <h2 className="text-2xl">What is included in this session</h2>
                <div className="grid gap-4 sm:grid-cols-2">{included.map(({ title, body, Icon }) => <div key={title} className="flex items-start gap-3 rounded-xl bg-[#F3F2FE] p-4"><Icon className="mt-0.5 shrink-0 text-primary" size={22}/><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm text-[#5c6070]">{body}</p></div></div>)}</div>
              </section>
            </div>
            <aside id="book-this-service" className="scroll-mt-24 rounded-2xl border border-[#c4c5d7] bg-white p-6 lg:col-span-5 lg:p-8">
              <div className="mb-6 flex items-center justify-between gap-3 border-b border-[#c4c5d7] pb-4"><div><h2 className="text-2xl">Book This Package</h2><p className="text-sm text-[#5c6070]">Instant enquiry to our care desk</p></div><span className="rounded-full bg-yellow px-3 py-1 text-sm font-semibold tabular-nums">{money(service.price)}</span></div>
              <ServiceBookingForm key={service.service_id} serviceId={service.service_id} serviceName={service.service_name}/>
            </aside>
          </div>}
    </main>
    <Footer />
  </>;
}
