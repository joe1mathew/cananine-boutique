'use client';
import {motion,Variants} from 'motion/react';

export const fadeUp:Variants={hidden:{opacity:0,y:18},visible:{opacity:1,y:0,transition:{duration:.48,ease:[.22,1,.36,1]}}};
export const stagger:Variants={hidden:{opacity:1},visible:{opacity:1,transition:{staggerChildren:.085,delayChildren:.04}}};
export const staggerItem:Variants={hidden:{opacity:0,y:14},visible:{opacity:1,y:0,transition:{duration:.42,ease:[.22,1,.36,1]}}};

export function Reveal({children,className='',delay=0}:{children:React.ReactNode;className?:string;delay?:number}){return <motion.div className={className} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{once:true,amount:.14,margin:'0px 0px -40px 0px'}} transition={{delay}}>{children}</motion.div>}

export function Entrance({children,className='',delay=0}:{children:React.ReactNode;className?:string;delay?:number}){return <motion.div className={className} initial="hidden" animate="visible" variants={{...fadeUp,visible:{...fadeUp.visible,transition:{duration:.52,delay,ease:[.22,1,.36,1]}}}}>{children}</motion.div>}
