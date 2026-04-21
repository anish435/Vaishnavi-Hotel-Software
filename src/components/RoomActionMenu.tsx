'use client';

import { useState, useRef, useEffect } from 'react';
import { Room, RoomStatus } from '@/types';
import { cn } from '@/lib/utils';
import { MoreVertical, Ban, Wrench, Clock, CheckCircle } from 'lucide-react';
import { useAppStore } from '@/lib/store';

interface RoomActionMenuProps {
    room: Room;
    onOpenChange?: (isOpen: boolean) => void;
}

export default function RoomActionMenu({ room, onOpenChange }: RoomActionMenuProps) {
    const { updateRoomStatus } = useAppStore();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const toggleOpen = (newVal: boolean) => {
        setIsOpen(newVal);
        onOpenChange?.(newVal);
    };

    const handleAction = (status: RoomStatus) => {
        if (room.status === 'OCCUPIED') {
            if (!confirm(`Warning: Room ${room.number} is actively OCCUPIED. Changing status will not perform a checkout. Continue?`)) {
                return;
            }
        }
        updateRoomStatus(room.id, status);
        toggleOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                toggleOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="relative z-50" onClick={(e) => e.stopPropagation()} ref={menuRef}>
            <button
                onClick={() => toggleOpen(!isOpen)}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-zinc-500 dark:text-zinc-400"
            >
                <MoreVertical size={16} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-8 w-48 bg-white dark:bg-zinc-900 rounded-lg shadow-xl border border-zinc-200 dark:border-zinc-800 py-1 z-[100] animate-in fade-in zoom-in-95 duration-100 origin-top-right overflow-hidden">
                    <div className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-100 dark:border-zinc-800 mb-1">
                        Set Status
                    </div>

                    <button
                        onClick={() => handleAction('AVAILABLE')}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 text-green-600"
                    >
                        <CheckCircle size={14} /> Available
                    </button>
                    <button
                        onClick={() => handleAction('NOT_READY')}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 text-orange-600"
                    >
                        <Clock size={14} /> Not Ready
                    </button>
                    <button
                        onClick={() => handleAction('MAINTENANCE')}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 text-zinc-600"
                    >
                        <Wrench size={14} /> Maintenance
                    </button>
                    <button
                        onClick={() => handleAction('BLOCKED')}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 text-purple-600"
                    >
                        <Ban size={14} /> Blocked
                    </button>
                </div>
            )}
        </div>
    );
}
