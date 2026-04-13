'use client';

import { useAppStore } from '@/lib/store';
import { Room } from '@/types';
import { X, LogOut, Receipt, Printer, ArrowLeft } from 'lucide-react';
import { differenceInCalendarDays, differenceInMinutes, parseISO, format } from 'date-fns';
import { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { BillInvoice } from './BillInvoice';

interface CheckoutModalProps {
    room: Room | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function CheckoutModal({ room, isOpen, onClose }: CheckoutModalProps) {
    const { checkIns, guests, checkOutRoom } = useAppStore();
    const [showPreview, setShowPreview] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);
    const [customEndDate, setCustomEndDate] = useState<string>('');

    useEffect(() => {
        if (isOpen) {
            setCustomEndDate(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
        }
    }, [isOpen]);

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Bill-${room?.number}-${new Date().toISOString()}`,
    });

    if (!isOpen || !room) return null;

    // Logic Search
    const checkIn = checkIns.find(c => c.roomId === room.id && c.status === 'ACTIVE');
    if (!checkIn) return null;

    const guest = guests.find(g => g.id === checkIn.guestId);
    if (!guest) return null;

    // Calculations
    const startDate = parseISO(checkIn.checkInDate);
    // Use custom endDate from input if available, else fallback to exactly now
    const endDate = customEndDate ? parseISO(customEndDate) : new Date();
    
    // If the input date is totally invalid, default back softly
    const safeEndDate = isNaN(endDate.getTime()) ? new Date() : endDate;

    const totalMinutes = differenceInMinutes(safeEndDate, startDate);
    let days = Math.floor(totalMinutes / (24 * 60));
    const remainderMinutes = totalMinutes % (24 * 60);

    if (days <= 0) {
        days = 1;
    } else if (remainderMinutes > 60) {
        days += 1; // Exceeded 1 hr grace period
    }

    const rentAmount = checkIn.rentPerDay * days;
    const extraGuestAmount = (checkIn.extraGuests * 500) * days;
    const subTotal = rentAmount + extraGuestAmount;

    const taxAmount = checkIn.includeTax ? 0 : (subTotal * 0.05);
    const totalAmount = subTotal + taxAmount;

    const handleConfirmCheckout = () => {
        // Compute final checkout date to write back to store/firebase
        const finalCheckOutTime = isNaN(endDate.getTime()) ? new Date() : endDate;

        // 1. Checkout logic
        checkOutRoom(room, finalCheckOutTime.toISOString());

        if (showPreview) {
            handlePrint ? handlePrint() : null;
        }

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">

            {/* Container adapts based on view */}
            <div className={`bg-white dark:bg-zinc-900 w-full ${showPreview ? 'max-w-4xl h-[90vh]' : 'max-w-2xl'} rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col transition-all duration-300`}>

                {/* Header */}
                <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
                    <div>
                        <h2 className="text-xl font-bold text-red-600 flex items-center gap-2">
                            <LogOut size={20} /> Checkout Room {room.number}
                        </h2>
                        <p className="text-sm text-zinc-500">
                            {showPreview ? 'Previewing Final Tax Invoice' : 'Review final bill details'}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* content */}
                <div className="flex-1 overflow-y-auto bg-zinc-100 dark:bg-zinc-950/50 p-6">

                    {!showPreview ? (
                        <div className="space-y-6">
                            {/* Summary View */}
                            <div className="bg-zinc-50 dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-zinc-500 uppercase">Guest Name</label>
                                    <p className="font-medium text-lg">{guest?.name || 'Unknown'}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-zinc-500 uppercase">Phone</label>
                                    <p className="font-medium text-lg">{guest?.phone1 || '--'}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-zinc-500 uppercase">Check In</label>
                                    <p className="text-sm font-medium">{format(startDate, 'dd MMM yyyy, hh:mm a')}</p>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-500 uppercase flex items-center justify-between">
                                        Check Out (Edit Actual)
                                    </label>
                                    <input
                                        type="datetime-local"
                                        className="w-full text-sm font-medium bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md px-2 py-1 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={customEndDate}
                                        onChange={(e) => setCustomEndDate(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                                <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-800">
                                    <span className="text-zinc-600 dark:text-zinc-400">Total Days</span>
                                    <span className="font-bold">{days} Days</span>
                                </div>

                                <div className="flex justify-between items-center">
                                    <span className="text-zinc-600 dark:text-zinc-400">Room Rent ({days} x ₹{checkIn.rentPerDay})</span>
                                    <span className="font-mono">₹{rentAmount.toFixed(2)}</span>
                                </div>

                                {checkIn.extraGuests > 0 && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-600 dark:text-zinc-400">Extra Guests ({checkIn.extraGuests} x ₹500 x {days} days)</span>
                                        <span className="font-mono">₹{extraGuestAmount.toFixed(2)}</span>
                                    </div>
                                )}

                                <div className="flex justify-between items-center text-zinc-500 text-sm">
                                    <span>GST (5%) {checkIn.includeTax ? '(Included)' : ''}</span>
                                    <span className="font-mono">₹{taxAmount.toFixed(2)}</span>
                                </div>

                                <div className="flex justify-between items-center pt-3 border-t border-zinc-200 dark:border-zinc-700 mt-2">
                                    <span className="text-lg font-bold">Total Payable</span>
                                    <span className="text-2xl font-bold text-green-600">₹{Math.round(totalAmount).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex justify-center">
                            {/* Print Preview Wrapper */}
                            <div className="shadow-2xl opacity-90 scale-95 origin-top">
                                <BillInvoice
                                    ref={printRef}
                                    room={room}
                                    guest={guest}
                                    checkIn={checkIn}
                                    checkoutDate={safeEndDate}
                                    days={days}
                                    totalAmount={totalAmount}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex justify-between gap-3">
                    {showPreview ? (
                        <button
                            onClick={() => setShowPreview(false)}
                            className="px-6 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
                        >
                            <ArrowLeft size={16} /> Back to Summary
                        </button>
                    ) : (
                        <button
                            onClick={onClose}
                            className="px-6 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                            Cancel
                        </button>
                    )}

                    <div className="flex gap-3">
                        {!showPreview && (
                            <button
                                onClick={() => setShowPreview(true)}
                                className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20 flex items-center gap-2"
                            >
                                <Printer size={18} /> Preview Bill
                            </button>
                        )}

                        {showPreview && (
                            <button
                                onClick={handleConfirmCheckout}
                                className="px-8 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold shadow-lg shadow-green-500/20 flex items-center gap-2"
                            >
                                <Receipt size={18} /> Confirm & Print
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
