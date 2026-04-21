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
    const extraGuestPrice = useAppStore((s) => s.extraGuestPrice);
    const [showPreview, setShowPreview] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);
    const [customEndDate, setCustomEndDate] = useState<string>('');

    // Payment splits
    const [payments, setPayments] = useState({
        cash: 0,
        neft: 0,
        creditCard: 0,
        btc: 0,
    });
    const [paymentMode, setPaymentMode] = useState<string>('Cash');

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

    const guest = guests.find(g => g.id === checkIn.guestId) || {
        id: checkIn.guestId,
        name: 'Unknown Guest',
        phone1: 'N/A',
        address: '',
        city: '',
        nationality: 'INDIAN',
        isForeigner: false,
        idProofType: 'N/A',
        idProofNumber: '',
        companyName: '',
    } as any;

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
    const extraGuestAmount = (checkIn.extraGuests * extraGuestPrice) * days;
    const subTotal = rentAmount + extraGuestAmount;

    const taxAmount = checkIn.includeTax ? 0 : (subTotal * 0.05);
    const totalAmount = subTotal + taxAmount;
    const roundedTotal = Math.round(totalAmount);
    
    // Balance calculation based on new phase 1 history requirements
    const advance = checkIn.advancePaid || 0;
    const balance = roundedTotal - advance;

    const totalPaidNow = payments.cash + payments.neft + payments.creditCard + payments.btc;
    const isPaymentMatching = totalPaidNow === balance;
    const remainingToPay = balance - totalPaidNow;

    // Refund logic (if advance is more than total amount)
    const refund = balance < 0 ? Math.abs(balance) : 0;
    const actualBalance = balance > 0 ? balance : 0;

    const handleConfirmCheckout = () => {
        if (actualBalance > 0 && !isPaymentMatching && remainingToPay !== 0 && payments.btc === 0) {
            if (!confirm(`Warning: The payment distributions (₹${totalPaidNow}) do not match the Balance (₹${actualBalance}). Continue?`)) {
                return;
            }
        }

        // Compute final checkout date to write back to store/firebase
        const finalCheckOutTime = isNaN(endDate.getTime()) ? new Date() : endDate;

        // 1. Checkout logic (Phase 1 history payload inclusion)
        checkOutRoom(room, finalCheckOutTime.toISOString(), {
            advance,
            balance: actualBalance,
            cash: payments.cash,
            refund,
            neft: payments.neft,
            creditCard: payments.creditCard,
            btc: payments.btc,
            paymentMode,
            guestStateCity: guest.city || guest.address || 'N/A',
            companyGst: checkIn.gstPercent > 0 ? 'GST_PRESENT' : '', // Placeholder mapped correctly in store later
        });

        if (showPreview) {
            handlePrint ? handlePrint() : null;
        }

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">

            {/* Container adapts based on view */}
            <div className={`bg-white dark:bg-zinc-900 w-full ${showPreview ? 'max-w-4xl h-[90vh]' : 'max-w-2xl max-h-[90vh]'} rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col transition-all duration-300`}>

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
                                    <span className="text-lg font-bold">Grand Total</span>
                                    <span className="text-xl font-bold">₹{roundedTotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-blue-600">
                                    <span className="font-medium">Less: Advance Paid</span>
                                    <span className="font-mono font-bold">- ₹{advance.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-zinc-200 dark:border-zinc-700 text-red-600">
                                    <span className="text-xl font-black">Balance Payable</span>
                                    <span className="text-2xl font-black">₹{actualBalance.toLocaleString()}</span>
                                </div>
                                {refund > 0 && (
                                     <div className="flex justify-between items-center text-green-600">
                                         <span className="text-lg font-bold">Refund Due</span>
                                         <span className="text-xl font-bold">₹{refund.toLocaleString()}</span>
                                     </div>
                                )}
                            </div>

                            {/* Payment Settlement Module */}
                            {actualBalance > 0 && (
                                <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 pb-2 mb-3">
                                        Payment Settlement
                                    </h3>
                                    
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="text-xs font-semibold text-zinc-500 block mb-1">Cash (₹)</label>
                                            <input type="number" min="0" value={payments.cash || ''} onChange={e => setPayments(p => ({...p, cash: Number(e.target.value)}))} className="w-full px-2 py-1.5 border dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 rounded text-sm"/>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-zinc-500 block mb-1">NEFT / UPI (₹)</label>
                                            <input type="number" min="0" value={payments.neft || ''} onChange={e => setPayments(p => ({...p, neft: Number(e.target.value)}))} className="w-full px-2 py-1.5 border dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 rounded text-sm"/>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-zinc-500 block mb-1">Credit Card (₹)</label>
                                            <input type="number" min="0" value={payments.creditCard || ''} onChange={e => setPayments(p => ({...p, creditCard: Number(e.target.value)}))} className="w-full px-2 py-1.5 border dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 rounded text-sm"/>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-zinc-500 block mb-1">Bill To Company (B.T.C) (₹)</label>
                                            <input type="number" min="0" value={payments.btc || ''} onChange={e => setPayments(p => ({...p, btc: Number(e.target.value)}))} className="w-full px-2 py-1.5 border dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 rounded text-sm"/>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-2 pt-2 border-t dark:border-zinc-800">
                                        <div>
                                            <label className="text-xs font-semibold text-zinc-500 mb-1">Primary Mode</label>
                                            <select value={paymentMode} onChange={e => setPaymentMode(e.target.value)} className="block w-32 border outline-none text-sm p-1 rounded bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700">
                                                <option>Cash</option>
                                                <option>UPI</option>
                                                <option>Credit Card</option>
                                                <option>NEFT</option>
                                                <option>B.T.C</option>
                                            </select>
                                        </div>
                                        
                                        <div className="text-right">
                                            {remainingToPay === 0 ? (
                                                <span className="text-sm font-bold text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded">Settled Fully</span>
                                            ) : (
                                                <span className={`text-sm font-bold px-2 py-1 rounded ${remainingToPay > 0 ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' : 'text-purple-600 bg-purple-50 dark:bg-purple-900/30'}`}>
                                                    {Math.abs(remainingToPay)} {remainingToPay > 0 ? 'Remaining' : 'Overpaid'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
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
                            <>
                                <button
                                    onClick={handleConfirmCheckout}
                                    className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                                >
                                    <LogOut size={18} /> Checkout Without Bill
                                </button>
                                <button
                                    onClick={() => setShowPreview(true)}
                                    className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20 flex items-center gap-2"
                                >
                                    <Printer size={18} /> Preview & Print Bill
                                </button>
                            </>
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
