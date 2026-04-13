'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Moon, Sun, LayoutGrid, Clock, BarChart3, FileText, Package, Users } from 'lucide-react';
import CheckoutReminders from './CheckoutReminders';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { theme, toggleTheme } = useAppStore();
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
    }, [theme]);

    // Prevent hydration mismatch
    if (!mounted) {
        return <body className="antialiased opacity-0">{children}</body>;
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
                        
                        <div className="pt-6 pb-2">
                            <span className="px-3 text-xs font-bold uppercase tracking-wider text-zinc-400">Admin</span>
                        </div>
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
                                 <div className="h-8 w-8 bg-blue-900/40 text-blue-500 rounded-full flex items-center justify-center font-bold text-xs border border-blue-500/20">A</div>
                                 <div className="flex flex-col">
                                     <span className="text-xs font-bold">Administrator</span>
                                     <span className="text-[10px] text-zinc-500">admin</span>
                                 </div>
                             </div>
                             <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-zinc-100">
                                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                            </button>
                        </div>
                    </div>
                </aside>

                <div className="flex-1 flex flex-col relative overflow-hidden bg-white dark:bg-[#09090b]">
                    {/* Header stripped to just mobile hamburger and maybe path name if needed, but omitted for clean dashboard look */}
                    <main className="flex-1 overflow-x-hidden overflow-y-auto w-full p-4 md:p-6 lg:p-8">
                        {children}
                    </main>
                    <CheckoutReminders />
                </div>
            </div>
        </body>
    );
}
