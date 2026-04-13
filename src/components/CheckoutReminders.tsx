'use client';

import { useAppStore } from '@/lib/store';
import { useEffect, useState } from 'react';
import { differenceInMinutes, parseISO, format } from 'date-fns';
import { Bell, Clock, MoreVertical, X } from 'lucide-react';
import { CheckIn } from '@/types';

export default function CheckoutReminders() {
    const { checkIns, rooms, snoozedReminders, snoozeReminder, extendCheckOut } = useAppStore();
    const [currentTime, setCurrentTime] = useState(Date.now());
    
    // UI State for extending dialog per checkInId
    const [extendingId, setExtendingId] = useState<string | null>(null);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(Date.now());
        }, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const activeReminders = checkIns.filter(checkIn => {
        if (checkIn.status !== 'ACTIVE') return false;
        
        // 1.5 hours = 90 minutes. Show reminder if within 90 minutes of checkout or overdue
        const checkoutTime = parseISO(checkIn.checkOutDate).getTime();
        const minutesLeft = (checkoutTime - currentTime) / (1000 * 60);
        
        if (minutesLeft > 90) return false;
        
        // Check if snoozed
        const snoozedUntil = snoozedReminders[checkIn.id];
        if (snoozedUntil && currentTime < snoozedUntil) return false;
        
        return true;
    });

    if (activeReminders.length === 0) return null;

    const handleSnooze = (checkInId: string) => {
        // Snooze for 30 minutes
        snoozeReminder(checkInId, Date.now() + 30 * 60 * 1000);
    };

    const handleExtend = (checkInId: string, hours: number) => {
        extendCheckOut(checkInId, hours);
        setExtendingId(null);
    };

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full">
            {activeReminders.map(checkIn => {
                const room = rooms.find(r => r.id === checkIn.roomId);
                const checkoutTime = parseISO(checkIn.checkOutDate).getTime();
                const minutesLeft = Math.round((checkoutTime - currentTime) / (1000 * 60));
                
                const isOverdue = minutesLeft < 0;
                const statusColor = isOverdue ? 'bg-red-500' : 'bg-orange-500';
                
                return (
                    <div key={checkIn.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl p-4 animate-in slide-in-from-bottom-5">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${statusColor} animate-pulse`} />
                                <h3 className="font-bold text-sm">Checkout Reminder</h3>
                            </div>
                            <span className="text-xs font-bold px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded">
                                Room {room?.number}
                            </span>
                        </div>
                        
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                            {isOverdue ? (
                                <span className="text-red-500 font-medium">Overdue by {Math.abs(minutesLeft)} mins.</span>
                            ) : (
                                <span>Checkout in <span className="font-bold text-orange-500">{minutesLeft} mins</span>.</span>
                            )}
                            <div className="text-xs mt-1">
                                Scheduled: {format(checkoutTime, 'hh:mm a')}
                            </div>
                        </div>

                        {extendingId === checkIn.id ? (
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-zinc-500">Add time:</span>
                                {[1, 2, 4, 12].map(h => (
                                    <button
                                        key={h}
                                        onClick={() => handleExtend(checkIn.id, h)}
                                        className="px-2 py-1 text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                                    >
                                        +{h}h
                                    </button>
                                ))}
                                <button 
                                    onClick={() => setExtendingId(null)}
                                    className="ml-auto text-zinc-400 hover:text-zinc-600"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setExtendingId(checkIn.id)}
                                    className="flex-1 px-3 py-1.5 text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                                >
                                    Postpone
                                </button>
                                <button
                                    onClick={() => handleSnooze(checkIn.id)}
                                    className="px-3 py-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                                >
                                    Remind me later
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
