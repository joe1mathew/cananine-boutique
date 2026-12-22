'use client';

import Image, { type StaticImageData } from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Clock3 } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1] as const;
const wordVariants = {
  hidden: { opacity: 0, y: 20, filter: 'blur(5px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.56, ease } },
};
type Props = { image: StaticImageData };

export default function HeroAnimations({ image }: Props) {
  const reduceMotion = useReducedMotion();
  const heading = ['Gentle,', 'spotless', 'care', 'for', 'your', 'best', 'friend.'];
  return <div className="container relative grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
    <div aria-hidden="true" className="pointer-events-none absolute -left-16 top-10 h-48 w-48 rounded-full bg-blue-400/10 blur-3xl" />
    <motion.div initial="hidden" animate="visible" className="relative z-10 flex flex-col items-start gap-6" variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.12 } } }}>
      <motion.span variants={wordVariants} className="rounded-full bg-yellow px-3 py-1 text-xs font-semibold text-ink"><CheckCircle2 className="mr-1 inline" size={14}/> Active Care Packages · Dogs &amp; Cats</motion.span>
      <h1 aria-label="Gentle, spotless care for your best friend." className="max-w-xl text-4xl leading-tight lg:text-5xl">
        <span className="sr-only">Gentle, spotless care for your best friend.</span>
        <span aria-hidden="true" className="inline-flex flex-wrap gap-x-[.24em]">
          {heading.map((word, index) => <motion.span key={word} variants={wordVariants} className={index === 1 ? 'relative text-yellow' : ''}>{word}{index === 1 && <motion.span aria-hidden="true" className="absolute -bottom-1 left-0 h-[2px] rounded-full bg-yellow/70" initial={{ scaleX: 0, transformOrigin: 'left' }} animate={{ scaleX: 1 }} transition={{ delay: reduceMotion ? 0 : 1.15, duration: 0.55, ease }} />}</motion.span>)}
        </span>
      </h1>
      <motion.p variants={wordVariants} className="max-w-xl text-lg leading-relaxed text-blue-100">From quick nail trims and gentle puppy baths to full spa sessions and overnight boarding, every visit is tailored to your pet&apos;s comfort.</motion.p>
      <motion.div variants={wordVariants} className="flex flex-wrap gap-4">
        <a href="#booking" className="btn btn-yellow">Schedule a Visit</a>
        <a href="#services" className="btn btn-outline">Browse All Services</a>
      </motion.div>
    </motion.div>

    <motion.div initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }} animate={{ opacity: 1, scale: 1, y: reduceMotion ? 0 : [0, -5, 0] }} transition={reduceMotion ? { duration: 0 } : { opacity: { duration: 0.65, delay: 0.88, ease }, scale: { duration: 0.8, delay: 0.88, ease }, y: { duration: 7, delay: 1.75, repeat: Infinity, ease: 'easeInOut' } }} className="group relative z-10 overflow-hidden rounded-3xl border-2 border-yellow bg-white text-ink shadow-[0_24px_60px_rgba(2,12,38,.25)]">
      <motion.span aria-hidden="true" className="pointer-events-none absolute -right-4 -top-4 z-20 h-16 w-16 rounded-full bg-yellow/25 blur-xl" animate={reduceMotion ? undefined : { scale: [0.85, 1.1, 0.85], opacity: [0.45, 0.8, 0.45] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}/>
      <div className="relative h-80 overflow-hidden lg:h-96"><motion.div className="absolute inset-0" whileHover={reduceMotion ? undefined : { scale: 1.025 }} transition={{ duration: 0.7, ease }}><Image src={image} alt="Happy dogs in a bright grooming studio" fill priority placeholder="blur" className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw"/></motion.div><div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07152f]/15 via-transparent to-white/10"/></div>
      <motion.div initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: reduceMotion ? 0 : 1.25, ease }} className="flex flex-wrap items-center justify-between gap-4 p-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#EFEFFF] text-primary"><Clock3 size={20}/></span><div><p className="font-semibold">Open Daily · 9:00 AM – 7:00 PM</p><p className="text-sm text-[#5c6070]">Enquiries go straight to our care desk</p></div></div><span className="rounded-full bg-yellow px-3 py-1 text-sm font-semibold">Starting ₹199</span></motion.div>
      {!reduceMotion && <motion.span aria-hidden="true" className="pointer-events-none absolute right-5 top-1/2 z-20 h-2 w-2 rounded-full bg-yellow shadow-[0_0_18px_8px_rgba(250,204,21,.35)]" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 0.8, 0.45], scale: [0.6, 1.1, 0.9], y: [10, -4, 10] }} transition={{ delay: 1.5, duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}/>}</motion.div>
  </div>;
}
