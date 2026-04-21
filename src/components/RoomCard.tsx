'use client';

import { useState } from 'react';

import { Room, RoomStatus, CheckIn } from '@/types';
import { cn } from '@/lib/utils';
import { User, BedDouble, Star, Ban, Wrench, Clock, Receipt } from 'lucide-react';
import RoomActionMenu from './RoomActionMenu';
import { differenceInMinutes, parseISO } from 'date-fns';
import { useAppStore } from '@/lib/store';

interface RoomCardProps {
    room: Room;
    activeCheckIn?: CheckIn;
    onClick: () => void;
}

export default function RoomCard({ room, activeCheckIn, onClick }: RoomCardProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const status = room.status;
    const extraGuestPrice = useAppStore((s) => s.extraGuestPrice);

    // Status Styling Map - Backgrounds Only (Text is neutral)
    // Adjusted opacity for "Keep only background" feel
    const statusStyles: Record<RoomStatus, string> = {
        AVAILABLE: "bg-green-500/10 dark:bg-green-500/10 border-green-200/20 dark:border-green-800/30 hover:bg-green-500/20",
        OCCUPIED: "bg-red-500/10 dark:bg-red-500/10 border-red-200/20 dark:border-red-800/30 hover:bg-red-500/20 shadow-[0_0_15px_-3px_rgba(239,68,68,0.1)]",
        NOT_READY: "bg-orange-500/10 dark:bg-orange-500/10 border-orange-200/20 dark:border-orange-800/30 hover:bg-orange-500/20",
        MAINTENANCE: "bg-zinc-500/10 dark:bg-zinc-500/10 border-zinc-200/20 dark:border-zinc-800/30 hover:bg-zinc-500/20",
        BLOCKED: "bg-purple-500/10 dark:bg-purple-500/10 border-purple-200/20 dark:border-purple-800/30 hover:bg-purple-500/20",
    };

    const statusBadgeColors: Record<RoomStatus, string> = {
        AVAILABLE: "bg-green-500 text-white border-transparent",
        OCCUPIED: "bg-red-500 text-white border-transparent shadow-md shadow-red-500/20",
        NOT_READY: "bg-orange-500 text-white border-transparent",
        MAINTENANCE: "bg-zinc-500 text-white border-transparent",
        BLOCKED: "bg-purple-500 text-white border-transparent",
    };

    const iconColors: Record<RoomStatus, string> = {
        AVAILABLE: "text-green-600 dark:text-green-400",
        OCCUPIED: "text-red-600 dark:text-red-400",
        NOT_READY: "text-orange-600 dark:text-orange-400",
        MAINTENANCE: "text-zinc-500",
        BLOCKED: "text-purple-600 dark:text-purple-400",
    };

    let runningBill = 0;
    if (status === 'OCCUPIED' && activeCheckIn) {
        const totalMinutes = differenceInMinutes(new Date(), parseISO(activeCheckIn.checkInDate));
        let days = Math.floor(totalMinutes / (24 * 60));
        const rem = totalMinutes % (24 * 60);
        if (days <= 0) days = 1;
        else if (rem > 60) days += 1; // 1-hour grace

        const rent = activeCheckIn.rentPerDay * days;
        const extra = (activeCheckIn.extraGuests * extraGuestPrice) * days;
        const sub = rent + extra;
        const tax = activeCheckIn.includeTax ? 0 : (sub * 0.05);
        runningBill = Math.round(sub + tax);
    }

    return (
        <div
            onClick={onClick}
            className={cn(
                "relative p-5 rounded-2xl border transition-all duration-300 cursor-pointer group hover:scale-[1.02] backdrop-blur-sm",
                isMenuOpen ? "z-50" : "z-10",
                statusStyles[status]
            )}
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">
                        {room.number}
                    </h3>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mt-1">{room.type}</p>
                </div>

                <div className="flex items-center gap-2">
                    <div className={cn(
                        "px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase shadow-sm border",
                        statusBadgeColors[status]
                    )}>
                        {status.replace('_', ' ')}
                    </div>

                    <RoomActionMenu room={room} onOpenChange={setIsMenuOpen} />
                </div>
            </div>

            <div className="space-y-3">
                {/* Decorative Icons based on Type */}
                <div className={cn("flex gap-2 opacity-80", iconColors[status])}>
                    {room.type === 'SINGLE' && <User size={16} />}
                    {room.type === 'EXECUTIVE' && <><User size={16} /><BedDouble size={16} /></>}
                    {room.type === 'PREMIUM' && <><User size={16} /><BedDouble size={16} /><Star size={16} /></>}
                </div>

                {/* Status Specific Content - Keep text neutral for readability */}
                {status === 'AVAILABLE' && (
                    <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                        Ready for Check-In
                    </div>
                )}

                {status === 'OCCUPIED' && (
                    <div className="mt-2 text-sm text-zinc-900 dark:text-zinc-100">
                        <div className="text-xs uppercase mb-1 text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                            <Receipt size={12} />
                            Current Bill
                        </div>
                        <div className="font-bold text-xl">
                            ₹{runningBill.toLocaleString()}
                            <span className="text-xs font-medium opacity-60 ml-1 font-normal text-zinc-500">
                                {activeCheckIn?.includeTax ? '(Inc. Tax)' : ''}
                            </span>
                        </div>
                    </div>
                )}

                {status === 'NOT_READY' && (
                    <div className="text-sm font-medium flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                        <Clock size={16} /> Cleaning...
                    </div>
                )}

                {status === 'MAINTENANCE' && (
                    <div className="text-sm font-medium flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                        <Wrench size={16} /> Repairing
                    </div>
                )}

                {status === 'BLOCKED' && (
                    <div className="text-sm font-medium flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                        <Ban size={16} /> Do Not Book
                    </div>
                )}
            </div>

            {/* Hover Effect Light */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </div>
    );
}
