'use client';

import Image from 'next/image';
import Link from 'next/link';
import {motion} from 'motion/react';
import {memo,useMemo,useState} from 'react';
import {ArrowUpRight,Clock3,PawPrint,RefreshCw,Search} from 'lucide-react';
import {Service} from '@/types/service';
import {stagger,staggerItem} from '@/components/motion/Reveal';
import {useServices} from '@/components/services/ServicesProvider';

const categories=['All','Grooming','Bathing','Hygiene','Boarding','Day Care','Spa','Healthcare'];
const formatPrice=(value:number|string)=>Number.isFinite(Number(value))?`₹${Number(value).toLocaleString('en-IN')}`:'Price unavailable';

function ServiceArtwork({service}:{service:Service}){
  const[failed,setFailed]=useState(false);
  const imageHost=(()=>{try{return new URL(service.image_url).hostname}catch{return ''}})();
  return <div className="group/image relative h-56 overflow-hidden bg-gradient-to-br from-[#dce7ff] via-[#eef2ff] to-[#fdf3c5] sm:h-60">
    {service.image_url&&!failed?<Image src={service.image_url} alt={service.service_name} fill unoptimized={!['images.openai.com','lh3.googleusercontent.com'].includes(imageHost)} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition-transform duration-700 ease-out group-hover/image:scale-[1.06]" onError={()=>setFailed(true)}/>:<div className="grid h-full place-items-center text-primary"><span className="grid h-16 w-16 place-items-center rounded-full border border-white/70 bg-white/70 shadow-sm"><PawPrint size={30}/></span></div>}
    <div className="absolute inset-0 bg-gradient-to-t from-[#07152f]/75 via-[#07152f]/5 to-[#07152f]/15" aria-hidden="true"/>
    <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#14213b] shadow-sm">{service.category}</span>
    <span className="absolute bottom-4 left-4 font-mono text-xs font-medium tracking-wide text-white/90">{service.service_id}</span>
  </div>
}

function ServiceCard({service}:{service:Service}){
  return <motion.article whileHover={{y:-6,boxShadow:'0 22px 44px rgba(8,35,91,.14)'}} whileTap={{scale:.99}} transition={{duration:.24,ease:'easeOut'}} className="group flex h-full min-h-[465px] flex-col overflow-hidden rounded-[22px] border border-[#e3e7ef] bg-white shadow-[0_5px_18px_rgba(16,34,70,.055)] hover:border-[#c4d1ef]">
    <Link href={`/services/${encodeURIComponent(service.service_id)}`} className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-label={`View ${service.service_name} service, ${formatPrice(service.price)}, ${service.duration}`}>
      <ServiceArtwork service={service}/>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 sm:px-6">
        <h3 className="text-[23px] leading-tight text-[#17233d]">{service.service_name}</h3>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#687184]">{service.description||'Description not provided.'}</p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#edf0f5] pt-4">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#8992a3]">From</p><p className="mt-0.5 text-2xl font-semibold tracking-tight text-[#13203a]">{formatPrice(service.price)}</p></div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#687184]"><Clock3 size={14} className="shrink-0 text-primary"/>{service.duration||'Duration unavailable'}</div>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#0037B0] px-4 py-3 text-white transition-colors group-hover:bg-[#0b2f87]">
          <span className="text-sm font-semibold">Book Now</span><span className="grid h-7 w-7 place-items-center rounded-full bg-yellow text-[#15213a] transition-transform group-hover:translate-x-0.5"><ArrowUpRight size={16}/></span>
        </div>
      </div>
    </Link>
  </motion.article>
}
const MemoServiceCard=memo(ServiceCard);

function ServiceSkeleton(){return <div className="overflow-hidden rounded-[22px] border border-[#e7eaf0] bg-white shadow-sm"><div className="h-56 animate-pulse bg-gradient-to-br from-[#e6eaf2] to-[#f4f5f8] sm:h-60"/><div className="p-5 sm:p-6"><div className="h-6 w-2/3 animate-pulse rounded bg-slate-100"/><div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-100"/><div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-slate-100"/><div className="mt-6 flex justify-between border-t pt-4"><div className="h-8 w-24 animate-pulse rounded bg-slate-100"/><div className="h-5 w-16 animate-pulse rounded bg-slate-100"/></div><div className="mt-4 h-12 animate-pulse rounded-xl bg-[#e9eefb]"/></div></div>}

export default function ServiceGrid(){
  const{services:data,loading,error,retry:load}=useServices();const[category,setCategory]=useState('All'),[query,setQuery]=useState('');
  const searchIndex=useMemo(()=>new Map(data.map(service=>[service.service_id,`${service.service_name} ${service.category} ${service.description} ${service.service_id}`.toLowerCase()])),[data]);
  const shown=useMemo(()=>{const term=query.trim().toLowerCase(),selectedCategory=category.trim().toLowerCase();return data.filter(service=>(selectedCategory==='all'||service.category.trim().toLowerCase()===selectedCategory)&&(!term||searchIndex.get(service.service_id)?.includes(term)))},[data,category,query,searchIndex]);
  return <section id="services" className="container flex flex-col gap-8 py-14 lg:py-[76px]">
    <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{once:true,amount:.15}} className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><motion.div variants={staggerItem}><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-primary">Thoughtful care, beautifully done</p><h2 className="text-4xl text-[#17233d]">Pet Care Services</h2><p className="mt-2 text-[#667085]">Discover a little more comfort for every kind of companion.</p></motion.div><motion.label variants={staggerItem} className="relative block w-full md:w-80"><span className="sr-only">Search services</span><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7b8494]" size={19}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search grooming, spa, boarding..." className="control search-control"/></motion.label></motion.div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter services by category">{categories.map(item=><button key={item} onClick={()=>setCategory(item)} aria-pressed={category===item} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${category===item?'bg-primary text-white shadow-sm':'border border-[#d9deea] bg-white text-[#4c566b] hover:border-primary/30 hover:bg-[#f2f5fc]'}`}>{item}{item==='All'?` (${data.length})`:''}</button>)}</div>
    {loading?<div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0,1,2,3,4,5].map(index=><ServiceSkeleton key={index}/>)}</div>:error?<div className="rounded-2xl border border-[#e2e7f0] bg-white p-9 text-center shadow-sm"><p className="mb-4 text-sm text-[#536078]">{error}</p><button onClick={()=>void load()} className="btn btn-primary"><RefreshCw size={16}/>Try again</button></div>:!shown.length?<p className="rounded-2xl border border-dashed border-[#d7ddea] bg-white p-10 text-center text-sm text-[#657087]">No services match your search.</p>:<div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">{shown.map(service=><MemoServiceCard key={service.service_id} service={service}/>)}</div>}
  </section>
}
