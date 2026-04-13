'use client';

import { useAppStore } from '@/lib/store';
import RoomCard from './RoomCard';
import { Room } from '@/types';
import { FLOORS } from '@/lib/constants';

interface RoomGridProps {
    onCheckIn: (room: Room) => void;
}

export default function RoomGrid({ onCheckIn }: RoomGridProps) {
    const { rooms, checkIns, bills } = useAppStore();

    const handleRoomClick = (room: Room) => {
        // Pass logic up to parent to decide which modal (CheckIn vs Checkout)
        // The previous alert hardcode is removed.
        onCheckIn(room);
    };

    return (
        <div className="space-y-12">
            {FLOORS.map((floor) => {
                const floorRooms = rooms.filter(r => r.floor === floor);
                if (floorRooms.length === 0) return null;

                return (
                    <div key={floor} className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both" style={{ animationDelay: `${floor * 100}ms` }}>
                        <h2 className="text-lg font-medium text-zinc-400 mb-4 px-1 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-zinc-600"></span>
                            Floor {floor}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                            {floorRooms.map((room) => {
                                const activeCheckIn = room.status === 'OCCUPIED'
                                    ? checkIns.find(c => c.roomId === room.id && c.status === 'ACTIVE')
                                    : undefined;

                                const activeBill = activeCheckIn
                                    ? bills.find(b => b.checkInId === activeCheckIn.id)
                                    : undefined;

                                return (
                                    <RoomCard
                                        key={room.id}
                                        room={room}
                                        currentCheckIn={activeBill}
                                        onClick={() => handleRoomClick(room)}
                                    />
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
