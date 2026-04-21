'use client';

import { useState } from 'react';
import RoomGrid from '@/components/RoomGrid';
import CheckInModal from '@/components/CheckInModal';
import CheckoutModal from '@/components/CheckoutModal';
import StatusLegend from '@/components/StatusLegend';
import { Room } from '@/types';

export default function Home() {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // Modal States
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Unified Handler
  const handleRoomAction = (room: Room) => {
    setSelectedRoom(room);

    if (room.status === 'AVAILABLE') {
      setIsCheckInOpen(true);
    } else if (room.status === 'OCCUPIED') {
      setIsCheckoutOpen(true);
    }
    // Other statuses handled by manual menu (Not Ready, etc) or ignored
  };

  const closeModals = () => {
    setIsCheckInOpen(false);
    setIsCheckoutOpen(false);
    setSelectedRoom(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">Room Dashboard</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Manage rooms, check-ins, and floor status.</p>
        </div>
        <StatusLegend />
      </div>

      <RoomGrid onCheckIn={handleRoomAction} />

      {/* Modals */}
      <CheckInModal
        key={selectedRoom?.id ?? 'check-in-modal'}
        room={selectedRoom}
        isOpen={isCheckInOpen}
        onClose={closeModals}
      />

      <CheckoutModal
        room={selectedRoom}
        isOpen={isCheckoutOpen}
        onClose={closeModals}
      />
    </div>
  );
}
