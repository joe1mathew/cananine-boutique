'use client';
import {createContext,useCallback,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import type {Service} from '@/types/service';
type ServicesState={services:Service[];loading:boolean;error:string;retry:()=>void};
const ServicesContext=createContext<ServicesState|null>(null);
export function ServicesProvider({children}:{children:ReactNode}){const[services,setServices]=useState<Service[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);const retry=useCallback(()=>setAttempt(value=>value+1),[]);useEffect(()=>{const controller=new AbortController();setLoading(true);setError('');fetch('/api/services',{signal:controller.signal}).then(async response=>{const result=await response.json();if(!response.ok)throw Error(result.error||'Could not load services.');setServices(Array.isArray(result.services)?result.services:[])}).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Could not load services.')}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});return()=>controller.abort()},[attempt]);return <ServicesContext.Provider value={{services,loading,error,retry}}>{children}</ServicesContext.Provider>}
export function useServices(){const value=useContext(ServicesContext);if(!value)throw new Error('useServices must be used inside ServicesProvider.');return value}
