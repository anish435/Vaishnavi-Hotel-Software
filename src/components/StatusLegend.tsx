'use client';

import { RoomStatus } from '@/types';
import { cn } from '@/lib/utils';

export default function StatusLegend() {
    const statuses: { status: RoomStatus; label: string; color: string }[] = [
        { status: 'OCCUPIED', label: 'Occupied', color: 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]' },
        { status: 'AVAILABLE', label: 'Available', color: 'bg-green-500' },
        { status: 'NOT_READY', label: 'Not Ready', color: 'bg-orange-500' },
        { status: 'MAINTENANCE', label: 'Maintenance', color: 'bg-zinc-500' },
        { status: 'BLOCKED', label: 'Blocked Rooms', color: 'bg-purple-600' },
    ];

    return (
        <div className="flex flex-wrap gap-6 items-center bg-zinc-100 dark:bg-zinc-900/50 px-6 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 w-fit">
            {statuses.map((item) => (
                <div key={item.status} className="flex items-center gap-3">
                    <div className={cn("w-8 h-3 rounded-full", item.color)}></div>
                    <span className="text-sm font-semibold text-zinc-600 dark:text-zinc-300 tracking-wide uppercase text-[11px]">{item.label}</span>
                </div>
            ))}
        </div>
    );
}
