'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Moon, Sun, LayoutGrid, Clock, BarChart3, FileText, Package, Users, LogOut, CreditCard, Calendar, CalendarClock, Lock, Receipt } from 'lucide-react';
import CheckoutReminders from './CheckoutReminders';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import LoginPage from './auth/LoginPage';

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { theme, toggleTheme, advanceBookings } = useAppStore();
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();
    const [advanceNotifications, setAdvanceNotifications] = useState<string[]>([]);
    
    // Auth State
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        setMounted(true);
        const AUTHORIZED_EMAIL = process.env.NEXT_PUBLIC_AUTHORIZED_EMAIL || "anishkotikalapudi1@gmail.com";

        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                // Check if they came from Google
                const isGoogle = currentUser.providerData.some(p => p.providerId === 'google.com');
                
                if (isGoogle && currentUser.email !== AUTHORIZED_EMAIL) {
                    await signOut(auth);
                    localStorage.setItem('authError', 'Access denied. Unauthorized account.');
                    setUser(null);
                    setAuthLoading(false);
                    return;
                }
            }
            
            setUser(currentUser);
            setAuthLoading(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
    }, [theme]);

    // Advance Booking Scanner
    useEffect(() => {
        if (!advanceBookings) return;
        const tomorrowBookings = advanceBookings.filter(b => {
             if (b.status !== 'PENDING') return false;
             try {
                 const diff = Math.ceil((new Date(b.checkInDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                 return diff === 1; // Exactly tomorrow
             } catch(e) { return false; }
        });
        if (tomorrowBookings.length > 0) {
            setAdvanceNotifications(tomorrowBookings.map(b => `${b.guestName} checking in tomorrow (${b.roomsCount}x ${b.roomType}).`));
        }
    }, [advanceBookings]);

    // Prevent hydration mismatch
    if (!mounted || authLoading) {
        return <body className="antialiased opacity-0 bg-zinc-950">{children}</body>;
    }

    // Force Login Screen
    if (!user) {
        return (
            <body className="antialiased bg-zinc-950">
                <LoginPage />
            </body>
        );
    }

    return (
        <body className={cn("antialiased transition-colors duration-300",
            theme === 'dark' ? 'bg-[#09090b] text-zinc-100' : 'bg-slate-50 text-slate-900'
        )}>
            <div className="flex h-screen overflow-hidden">
                
                {/* SIdebar */}
                <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800/50 bg-white dark:bg-[#0c0c0e] flex flex-col hidden md:flex shrink-0">
                    <div className="p-6 flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-blue-500/20">V</div>
                        <div className="flex flex-col">
                            <h1 className="font-bold text-[15px] tracking-tight leading-tight">Vaishnavi Inn</h1>
                            <span className="text-xs text-zinc-500">POS & Billing</span>
                        </div>
                    </div>
                    
                    <nav className="flex-1 px-4 space-y-1 mt-4 overflow-y-auto">
                        <Link 
                            href="/" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname === '/' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <LayoutGrid size={18} className={pathname === '/' ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Room Grid
                        </Link>
                        <Link 
                            href="/history" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname?.includes('/history') ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <Clock size={18} className={pathname?.includes('/history') ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Sales History
                        </Link>
                        <Link 
                            href="/analytics" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname?.includes('/analytics') ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <BarChart3 size={18} className={pathname?.includes('/analytics') ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Analytics
                        </Link>
                        <Link 
                            href="/reports" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname?.includes('/reports') ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <FileText size={18} className={pathname?.includes('/reports') ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Summary Report
                        </Link>
                        <Link 
                            href="/credit/bills" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname === '/credit/bills' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <Receipt size={18} className={pathname === '/credit/bills' ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Credit Bills
                        </Link>
                        <Link 
                            href="/credit" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname === '/credit' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <CreditCard size={18} className={pathname === '/credit' ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Credit Clearances
                        </Link>
                        <Link 
                            href="/registers" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname?.includes('/registers') ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <Calendar size={18} className={pathname?.includes('/registers') ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Registers
                        </Link>
                        <Link 
                            href="/advance" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname?.includes('/advance') ? 'bg-blue-600/10 text-blue-600 dark:text-blue-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <CalendarClock size={18} className={pathname?.includes('/advance') ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Advance Booking
                        </Link>
                        
                        <div className="pt-6 pb-2">
                            <span className="px-3 text-xs font-bold uppercase tracking-wider text-zinc-400">Admin</span>
                        </div>
                        <Link 
                            href="/admin/tariffs" 
                            className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group", pathname?.includes('/admin') ? 'bg-red-600/10 text-red-600 dark:text-red-500' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/50')}
                        >
                            <Lock size={18} className={pathname?.includes('/admin') ? 'text-red-600 dark:text-red-500' : 'text-zinc-400 group-hover:text-zinc-500'} />
                            Tariff Management
                        </Link>
                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 cursor-not-allowed opacity-50">
                            <Package size={18} /> Inventory (Phase 2)
                        </div>
                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 cursor-not-allowed opacity-50">
                            <Users size={18} /> Staff (Phase 2)
                        </div>
                    </nav>

                    <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/50">
                        <div className="flex items-center justify-between pb-4">
                             <div className="flex items-center gap-3">
                                 {user.photoURL ? (
                                    <img src={user.photoURL} alt="Profile" className="h-8 w-8 rounded-full shadow-sm" />
                                 ) : (
                                    <div className="h-8 w-8 bg-blue-900/40 text-blue-500 rounded-full flex items-center justify-center font-bold text-xs border border-blue-500/20">
                                        {user.displayName?.charAt(0) || 'A'}
                                    </div>
                                 )}
                                 <div className="flex flex-col overflow-hidden max-w-[120px]">
                                     <span className="text-xs font-bold truncate">{user.displayName || 'Authorized User'}</span>
                                     <span className="text-[10px] text-zinc-500 truncate">{user.email}</span>
                                 </div>
                             </div>
                             
                             <div className="flex gap-1">
                                <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-zinc-100" title="Toggle Theme">
                                    {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                                </button>
                                <button onClick={() => signOut(auth)} className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-zinc-400 hover:text-red-500 transition-colors" title="Logout">
                                    <LogOut size={14} />
                                </button>
                             </div>
                        </div>
                    </div>
                </aside>

                <div className="flex-1 flex flex-col relative overflow-hidden bg-white dark:bg-[#09090b]">
                    {/* Header stripped to just mobile hamburger and maybe path name if needed, but omitted for clean dashboard look */}
                    <main className="flex-1 overflow-x-hidden overflow-y-auto w-full p-4 md:p-6 lg:p-8">
                        {children}
                    </main>
                    <CheckoutReminders />
                    
                    {/* Advance Booking Notifications */}
                    {advanceNotifications.length > 0 && (
                        <div className="absolute top-4 right-4 z-50 space-y-2 max-w-sm pointer-events-none">
                            {advanceNotifications.map((msg, i) => (
                                <div key={i} className="bg-emerald-600 shadow-2xl rounded-lg p-4 font-semibold text-white animate-in slide-in-from-right-10 pointer-events-auto flex items-center gap-3">
                                    <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                                    <p className="text-sm drop-shadow-md">{msg}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </body>
    );
}
