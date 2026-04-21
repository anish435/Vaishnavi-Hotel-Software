'use client';

import { RoomStatus } from '@/types';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';

export default function StatusLegend() {
    const { rooms } = useAppStore();

    const statuses: { status: RoomStatus; label: string; color: string }[] = [
        { status: 'OCCUPIED', label: 'Occupied', color: 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]' },
        { status: 'AVAILABLE', label: 'Available', color: 'bg-green-500' },
        { status: 'NOT_READY', label: 'Not Ready', color: 'bg-orange-500' },
        { status: 'MAINTENANCE', label: 'Maintenance', color: 'bg-zinc-500' },
        { status: 'BLOCKED', label: 'Blocked Rooms', color: 'bg-purple-600' },
    ];

    return (
        <div className="flex flex-wrap gap-6 items-center bg-zinc-100 dark:bg-zinc-900/50 px-6 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 w-fit">
            {statuses.map((item) => {
                const count = rooms.filter(r => r.status === item.status).length;
                return (
                    <div key={item.status} className="flex items-center gap-3 bg-zinc-950/40 px-3 py-1.5 rounded-lg border border-zinc-500/20">
                        <div className={cn("w-3 h-3 rounded-full", item.color)}></div>
                        <span className="text-sm font-semibold text-zinc-600 dark:text-zinc-300 tracking-wide">{item.label}</span>
                        <span className="ml-1 text-sm font-black text-amber-500">{count}</span>
                    </div>
                );
            })}
        </div>
    );
}
