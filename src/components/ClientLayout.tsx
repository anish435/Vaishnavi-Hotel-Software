'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Moon, Sun } from 'lucide-react';
import CheckoutReminders from './CheckoutReminders';

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { theme, toggleTheme } = useAppStore();
    const [mounted, setMounted] = useState(false);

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
            theme === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-slate-50 text-slate-900'
        )}>
            <div className="min-h-screen flex flex-col">
                <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-zinc-200 dark:border-zinc-800 px-6 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">V</div>
                        <h1 className="font-bold text-xl tracking-tight">Vaishnavi Hotel Manager</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                            aria-label="Toggle Theme"
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                    </div>
                </header>

                <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
                    {children}
                </main>
                <CheckoutReminders />
            </div>
        </body>
    );
}
