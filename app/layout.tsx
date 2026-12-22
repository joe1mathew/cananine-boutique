import type {Metadata} from 'next';import {Alata,Instrument_Sans,Spline_Sans_Mono} from 'next/font/google';import {MotionConfig} from 'motion/react';import './globals.css';
const alata=Alata({weight:'400',subsets:['latin'],display:'swap',variable:'--font-alata'});
const instrumentSans=Instrument_Sans({subsets:['latin'],display:'swap',variable:'--font-instrument-sans'});
const splineMono=Spline_Sans_Mono({subsets:['latin'],display:'swap',variable:'--font-spline-mono'});
export const metadata:Metadata={title:'canine.boutique | Pet Care Services & Booking',description:'Gentle, spotless care for your best friend.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className={`${alata.variable} ${instrumentSans.variable} ${splineMono.variable}`}><MotionConfig reducedMotion="user">{children}</MotionConfig></body></html>}
