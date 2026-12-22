import {redirect} from 'next/navigation';import {requireSession} from '@/lib/auth';
export default async function ProtectedAdminLayout({children}:{children:React.ReactNode}){try{await requireSession()}catch{redirect('/admin/login')}return children}
