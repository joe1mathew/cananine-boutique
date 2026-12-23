'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import CinematicReel, { type ReelImage } from '@/components/media/CinematicReel';

const promoImages: ReelImage[] = [
  { src: '/images/reels/promo-grooming.jpg', alt: 'A dog receiving a professional salon groom', position: { desktop: 'center 52%', tablet: 'center 54%', mobile: 'center 56%' } },
  { src: '/images/reels/promo-blow-dry.jpg', alt: 'A poodle receiving a gentle blow dry from a groomer', position: { desktop: 'center 68%', tablet: 'center 64%', mobile: 'center 60%' } },
  { src: '/images/reels/promo-trim.jpg', alt: 'A small dog receiving a careful coat trim', position: { desktop: 'center 52%', tablet: 'center 52%', mobile: 'center 50%' } },
  { src: '/images/reels/promo-bath.jpg', alt: 'A dog being gently bathed at a grooming salon', position: { desktop: 'center 52%', tablet: 'center 54%', mobile: 'center 54%' } },
];

export default function PromotionBanner() {
  return <motion.section aria-label="Featured pet care" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .18 }} transition={{ duration: .54, ease: [.22, 1, .36, 1] }} className="container pb-4">
    <div className="relative isolate overflow-hidden rounded-[28px] bg-[#0b1b3a] text-white shadow-[0_20px_55px_rgba(8,27,65,.16)]">
      <div className="pointer-events-none absolute -left-24 -top-28 -z-10 h-72 w-72 rounded-full bg-primary/40 blur-3xl" />
      <div className="grid lg:grid-cols-[1.08fr_.92fr]">
        <div className="flex flex-col items-start justify-center px-6 py-9 sm:px-10 sm:py-11 lg:px-12 lg:py-12">
          <span className="rounded-full border border-yellow/35 bg-yellow/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-yellow">Featured care</span>
          <h2 className="mt-5 max-w-xl font-display text-3xl leading-tight sm:text-[38px]">A thoughtful refresh, from nose to tail.</h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100 sm:text-base">Give your companion a gentle bath, careful coat care, and a little extra time to feel their best. Every visit is tailored to your pet.</p>
          <Link href="#booking" className="btn btn-yellow mt-6">Book a Visit<ArrowRight size={17} /></Link>
          <p className="mt-5 max-w-xl text-xs leading-relaxed text-blue-200/75">Browse our care packages and send an appointment enquiry. Our team will confirm your preferred time.</p>
        </div>
        <div className="relative min-h-[260px] overflow-hidden sm:min-h-[340px] lg:min-h-[390px]">
          <CinematicReel images={promoImages} label="Featured grooming and pet spa reel" />
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0b1b3a]/40 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0b1b3a]/20 lg:via-transparent lg:to-transparent" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-4 right-4 z-[2] rounded-full border border-white/40 bg-[#0b1b3a]/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">Care, with a little extra love</span>
        </div>
      </div>
    </div>
  </motion.section>;
}
