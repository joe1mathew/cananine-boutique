'use client';
import {usePathname} from 'next/navigation';import {motion} from 'motion/react';
export default function Template({children}:{children:React.ReactNode}){const path=usePathname();if(path.startsWith('/admin')||path.startsWith('/booking-status'))return children;return <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.22,ease:'easeOut'}}>{children}</motion.div>}
