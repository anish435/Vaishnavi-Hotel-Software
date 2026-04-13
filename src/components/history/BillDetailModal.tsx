'use client';

import { CheckoutRecord } from '@/types';
import { X, Printer, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface Props {
    bill: CheckoutRecord | null;
    onClose: () => void;
}

export default function BillDetailModal({ bill, onClose }: Props) {
    if (!bill) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm p-4 sm:p-0">
            <div className="bg-white dark:bg-[#0c0c0e] w-full sm:w-[500px] h-full shadow-2xl flex flex-col border-l border-zinc-200 dark:border-zinc-800 animate-in slide-in-from-right duration-300">
                <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/50 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <FileText size={18} /> Bill Details
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg">
                        <X size={18} />
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800/50">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-xs text-zinc-500 uppercase font-semibold">Bill No</span>
                                <p className="font-mono font-medium">{bill.id.slice(0, 8).toUpperCase()}</p>
                            </div>
                            <div>
                                <span className="text-xs text-zinc-500 uppercase font-semibold">Room No</span>
                                <p className="font-mono font-medium">{bill.roomNumber}</p>
                            </div>
                            <div className="col-span-2">
                                <span className="text-xs text-zinc-500 uppercase font-semibold">Guest Name</span>
                                <p className="font-medium text-lg">{bill.guestName}</p>
                            </div>
                            <div className="col-span-2">
                                <span className="text-xs text-zinc-500 uppercase font-semibold">Location</span>
                                <p className="font-medium">{bill.guestStateCity}</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Company & Tax</h3>
                        <div className="grid grid-cols-2 gap-y-2 text-sm">
                            <span className="text-zinc-500">Company Name</span>
                            <span className="text-right font-medium">{bill.companyName}</span>
                            <span className="text-zinc-500">GST Number</span>
                            <span className="text-right font-mono">{bill.companyGst}</span>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Stay Duration</h3>
                        <div className="grid grid-cols-2 gap-y-2 text-sm">
                            <span className="text-zinc-500">Check In</span>
                            <span className="text-right font-medium">{format(parseISO(bill.checkInTime), "dd MMM yyyy, hh:mm a")}</span>
                            <span className="text-zinc-500">Check Out</span>
                            <span className="text-right font-medium">{format(parseISO(bill.checkOutTime), "dd MMM yyyy, hh:mm a")}</span>
                            <span className="text-zinc-500">Total Nights</span>
                            <span className="text-right font-medium">{bill.daysStayed}</span>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Financial Breakdown</h3>
                        <div className="grid grid-cols-2 gap-y-2 text-sm">
                            <span className="text-zinc-500">Per Day Rate</span>
                            <span className="text-right font-mono">₹{bill.rentPerDay}</span>
                            <span className="text-zinc-500">Total Rent</span>
                            <span className="text-right font-mono">₹{bill.totalRent}</span>
                            <span className="text-zinc-500">Extra Bed</span>
                            <span className="text-right font-mono">₹{bill.extraBedCharges}</span>
                            <span className="text-zinc-500">GST Collected</span>
                            <span className="text-right font-mono">₹{bill.gstAmount}</span>
                            <div className="col-span-2 my-1 border-t border-zinc-200 dark:border-zinc-800 border-dashed"></div>
                            <span className="font-bold">Grand Total</span>
                            <span className="text-right font-bold text-lg text-emerald-600">₹{bill.grandTotal}</span>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Payment Settlements</h3>
                        <div className="grid grid-cols-2 gap-y-2 text-sm">
                            <span className="text-zinc-500">Advanced Paid</span>
                            <span className="text-right font-mono text-blue-600">₹{bill.advance}</span>
                            <span className="text-zinc-500">Cash Received</span>
                            <span className="text-right font-mono text-green-600">₹{bill.cash}</span>
                            <span className="text-zinc-500">NEFT / UPI</span>
                            <span className="text-right font-mono text-green-600">₹{bill.neft}</span>
                            <span className="text-zinc-500">Credit Card</span>
                            <span className="text-right font-mono text-green-600">₹{bill.creditCard}</span>
                            <span className="text-zinc-500">B.T.C</span>
                            <span className="text-right font-mono text-purple-600">₹{bill.btc}</span>
                            <span className="text-zinc-500">Refund</span>
                            <span className="text-right font-mono text-red-600">₹{bill.refund}</span>
                            <div className="col-span-2 my-1 border-t border-zinc-200 dark:border-zinc-800 border-dashed"></div>
                            <span className="font-bold">Net Balance (Owed)</span>
                            <span className={`text-right font-bold ${bill.balance > 0 ? 'text-red-600' : 'text-zinc-400'}`}>₹{bill.balance}</span>
                        </div>
                    </div>

                    <div className="space-y-2 pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Internal Notes</h3>
                        <textarea 
                            className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            rows={3}
                            placeholder="Add remarks here... (Stored locally only)"
                            defaultValue={bill.notes}
                        />
                    </div>
                </div>

                <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/50 bg-zinc-50 dark:bg-zinc-900/30 flex gap-3">
                    <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
                        Close
                    </button>
                    <button className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
                        <Printer size={16} /> Reprint
                    </button>
                </div>

            </div>
        </div>
    );
}
