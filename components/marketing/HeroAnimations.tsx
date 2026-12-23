'use client';

import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Clock3 } from 'lucide-react';
import CinematicReel, { type ReelImage } from '@/components/media/CinematicReel';

const ease = [0.22, 1, 0.36, 1] as const;
const wordVariants = {
  hidden: { opacity: 0, y: 20, filter: 'blur(5px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.56, ease } },
};

const heroImages: ReelImage[] = [
  { src: '/images/reels/hero-grooming.jpg', alt: 'A dog receiving professional grooming care', position: { desktop: 'center 68%', tablet: 'center 64%', mobile: 'center 54%' } },
  { src: '/images/reels/hero-bath.jpg', alt: 'A dog enjoying a gentle salon bath', position: { desktop: 'center 66%', tablet: 'center 62%', mobile: 'center 56%' } },
  { src: '/images/reels/hero-puppy-spa.jpg', alt: 'A freshly groomed dog in a bright studio', position: { desktop: 'center 54%', tablet: 'center 54%', mobile: 'center 56%' } },
];

export default function HeroAnimations() {
  const reduceMotion = useReducedMotion();
  return <div className="absolute inset-0">
    <CinematicReel images={heroImages} label="Canine Boutique pet care reel" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0037B0] via-[#0037B0]/70 to-[#0037B0]/15" />
    <div className="container relative z-10 flex min-h-[90vh] flex-col justify-end gap-8 pb-10 pt-28 lg:flex-row lg:items-end lg:justify-between lg:pb-12">
      <motion.div initial={reduceMotion ? false : 'hidden'} animate="visible" variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.12 } } }} className="flex max-w-2xl flex-col items-start gap-4">
        <motion.span variants={wordVariants} className="rounded-full bg-yellow px-3 py-1 text-xs font-semibold text-ink"><CheckCircle2 className="mr-1 inline" size={14}/>11 Active Care Packages · Dogs &amp; Cats</motion.span>
        <h1 className="text-balance text-4xl leading-tight text-white lg:text-5xl"><span className="sr-only">Gentle, spotless care for your best friend.</span><span aria-hidden="true" className="inline-flex flex-wrap gap-x-[.24em]">{['Gentle,', 'spotless', 'care', 'for', 'your', 'best', 'friend.'].map((word, index) => <motion.span key={word} variants={wordVariants} className={index === 1 ? 'relative text-yellow' : ''}>{word}{index === 1 && <motion.span aria-hidden="true" className="absolute -bottom-1 left-0 h-[2px] rounded-full bg-yellow/70" initial={{ scaleX: 0, transformOrigin: 'left' }} animate={{ scaleX: 1 }} transition={{ delay: reduceMotion ? 0 : 1.15, duration: 0.55, ease }} />}</motion.span>)}</span></h1>
        <motion.p variants={wordVariants} className="max-w-xl text-lg leading-relaxed text-blue-100">From quick nail trims and gentle puppy baths to full spa sessions and overnight boarding, every visit is tailored to your pet&apos;s comfort.</motion.p>
        <motion.div variants={wordVariants} className="flex flex-wrap gap-4 pt-1"><a href="#booking" className="btn btn-yellow">Schedule a Visit</a><a href="#services" className="btn border border-white bg-white/10 text-white hover:bg-white hover:text-primary">Browse All Services</a></motion.div>
      </motion.div>
      <motion.div initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, delay: reduceMotion ? 0 : .9, ease }} className="flex shrink-0 flex-wrap items-center justify-between gap-5 rounded-2xl border border-yellow bg-white p-4 text-ink shadow-xl sm:gap-8">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#EFEFFF] text-primary"><Clock3 size={20}/></span><div><p className="font-semibold">Open Daily · 9:00 AM – 7:00 PM</p><p className="text-sm text-[#5c6070]">Enquiries go straight to our care desk</p></div></div>
        <span className="rounded-full bg-yellow px-3 py-1 text-sm font-semibold">Starting ₹199</span>
      </motion.div>
    </div>
  </div>;
}
