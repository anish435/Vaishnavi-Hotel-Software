'use client';

import { useState, useMemo, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { format, parseISO, isSameDay, isSameMonth } from 'date-fns';
import { useReactToPrint } from 'react-to-print';
import { Printer, Calendar, BarChart3, FileText } from 'lucide-react';

type ViewMode = 'daily' | 'monthly';

function fmt(n: number) {
    return '₹' + Math.round(n).toLocaleString('en-IN');
}

export default function ReportsDashboard() {
    const { checkouts } = useAppStore();
    const [viewMode, setViewMode] = useState<ViewMode>('monthly');
    const [reportDate, setReportDate] = useState<string>(
        format(new Date(), 'yyyy-MM-dd')
    );
    const [reportMonth, setReportMonth] = useState<string>('2025-06');
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle:
            viewMode === 'daily'
                ? `Daily_Report_${reportDate}`
                : `Monthly_Report_${reportMonth}`,
    });

    // ── Filter bills ──────────────────────────────────────────────────────────
    const filteredBills = useMemo(() => {
        if (viewMode === 'daily') {
            return checkouts.filter((c) => {
                try {
                    return isSameDay(parseISO(c.checkOutTime), parseISO(reportDate));
                } catch {
                    return false;
                }
            });
        } else {
            // Monthly: match YYYY-MM in checkInTime (June PDF data uses checkInTime=June)
            return checkouts.filter((c) => {
                const inMonth = c.checkInTime.startsWith(reportMonth);
                const outMonth = c.checkOutTime.startsWith(reportMonth);
                return inMonth || outMonth;
            });
        }
    }, [checkouts, viewMode, reportDate, reportMonth]);

    const totals = useMemo(() => ({
        count: filteredBills.length,
        totalRent: filteredBills.reduce((a, c) => a + (c.totalRent || 0), 0),
        extraBed: filteredBills.reduce((a, c) => a + (c.extraBedCharges || 0), 0),
        gst: filteredBills.reduce((a, c) => a + (c.gstAmount || 0), 0),
        grandTotal: filteredBills.reduce((a, c) => a + (c.grandTotal || 0), 0),
        advance: filteredBills.reduce((a, c) => a + (c.advance || 0), 0),
        balance: filteredBills.reduce((a, c) => a + (c.balance || 0), 0),
        cash: filteredBills.reduce((a, c) => a + (c.cash || 0), 0),
        neft: filteredBills.reduce((a, c) => a + (c.neft || 0), 0),
        credit: filteredBills.reduce((a, c) => a + (c.creditCard || 0), 0),
        btc: filteredBills.reduce((a, c) => a + (c.btc || 0), 0),
    }), [filteredBills]);

    const periodLabel =
        viewMode === 'daily'
            ? format(parseISO(reportDate), 'dd MMMM yyyy')
            : format(parseISO(reportMonth + '-01'), 'MMMM yyyy');

    return (
        <div className="space-y-6">

            {/* Controls */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1">Summary Reports</h1>
                    <p className="text-sm text-zinc-500">
                        View and print daily or monthly closure reports.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Mode Toggle */}
                    <div className="flex bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('daily')}
                            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
                                viewMode === 'daily'
                                    ? 'bg-white dark:bg-zinc-800 shadow text-zinc-900 dark:text-zinc-100'
                                    : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                            }`}
                        >
                            <FileText size={14} /> Daily
                        </button>
                        <button
                            onClick={() => setViewMode('monthly')}
                            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
                                viewMode === 'monthly'
                                    ? 'bg-white dark:bg-zinc-800 shadow text-zinc-900 dark:text-zinc-100'
                                    : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                            }`}
                        >
                            <BarChart3 size={14} /> Monthly
                        </button>
                    </div>

                    {/* Date Input */}
                    <div className="flex items-center gap-3 bg-white dark:bg-[#0c0c0e] p-2 border border-zinc-200 dark:border-zinc-800/50 rounded-xl shadow-sm">
                        <Calendar size={16} className="text-zinc-400 ml-2" />
                        {viewMode === 'daily' ? (
                            <input
                                type="date"
                                value={reportDate}
                                onChange={(e) => setReportDate(e.target.value)}
                                className="bg-transparent text-sm focus:outline-none dark:text-zinc-200 pr-2 font-medium"
                            />
                        ) : (
                            <input
                                type="month"
                                value={reportMonth}
                                onChange={(e) => setReportMonth(e.target.value)}
                                className="bg-transparent text-sm focus:outline-none dark:text-zinc-200 pr-2 font-medium"
                            />
                        )}
                    </div>

                    <button
                        onClick={() => handlePrint()}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg flex items-center gap-2"
                    >
                        <Printer size={18} /> Print Report
                    </button>
                </div>
            </div>

            {/* Summary Cards — monthly only */}
            {viewMode === 'monthly' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 print:hidden">
                    {[
                        { label: 'Total Guests', value: totals.count.toString(), color: 'blue' },
                        { label: 'Grand Total', value: fmt(totals.grandTotal), color: 'emerald' },
                        { label: 'Cash Collected', value: fmt(totals.cash), color: 'amber' },
                        { label: 'GST Collected', value: fmt(totals.gst), color: 'purple' },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4"
                        >
                            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                                {card.label}
                            </p>
                            <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* Print Table */}
            <div className="bg-white text-black overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm print:border-none print:shadow-none print:rounded-none">
                <style dangerouslySetInnerHTML={{
                    __html: `
                    @media print {
                        body { background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        @page { size: A4 landscape; margin: 8mm; }
                        * { color: black !important; border-color: #e5e7eb !important; }
                        .print\\:hidden { display: none !important; }
                    }
                `}} />

                <div ref={printRef} className="p-6 print:p-0 min-w-[1200px]">
                    {/* Header */}
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-black uppercase tracking-widest">Vaishnavi Inn</h2>
                        <p className="text-base font-bold text-gray-600 uppercase mt-1">
                            {viewMode === 'daily' ? 'Daily' : 'Monthly'} Summary Report — {periodLabel}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                            Total Entries: {totals.count}
                        </p>
                        <div className="border-b-2 border-dashed border-gray-300 mt-3" />
                    </div>

                    {/* Table */}
                    <table className="w-full text-left text-[11px] border-collapse">
                        <thead>
                            <tr className="bg-gray-100 border-b-2 border-black">
                                <th className="p-1.5 font-bold">#</th>
                                <th className="p-1.5 font-bold">Room</th>
                                <th className="p-1.5 font-bold">Guest Name</th>
                                <th className="p-1.5 font-bold">Company</th>
                                <th className="p-1.5 font-bold">Check-In</th>
                                <th className="p-1.5 font-bold">Check-Out</th>
                                <th className="p-1.5 font-bold text-center">Days</th>
                                <th className="p-1.5 font-bold text-right border-l border-gray-300">Rent</th>
                                <th className="p-1.5 font-bold text-right">E.Bed</th>
                                <th className="p-1.5 font-bold text-right">GST</th>
                                <th className="p-1.5 font-bold text-right">Total</th>
                                <th className="p-1.5 font-bold text-right border-l border-gray-300">Adv</th>
                                <th className="p-1.5 font-bold text-right">Bal</th>
                                <th className="p-1.5 font-bold text-right border-l border-gray-300">Cash</th>
                                <th className="p-1.5 font-bold text-right">UPI/NEFT</th>
                                <th className="p-1.5 font-bold text-right">Card</th>
                                <th className="p-1.5 font-bold text-right">BTC</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBills.map((b, idx) => (
                                <tr key={b.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                    <td className="p-1.5 text-gray-400">{idx + 1}</td>
                                    <td className="p-1.5 font-mono font-bold">{b.roomNumber}</td>
                                    <td className="p-1.5 max-w-[140px] truncate">{b.guestName.replace(/\r/g, ' ')}</td>
                                    <td className="p-1.5 text-gray-500 max-w-[100px] truncate">{b.companyName}</td>
                                    <td className="p-1.5 text-[10px]">{format(parseISO(b.checkInTime), 'dd/MM/yy HH:mm')}</td>
                                    <td className="p-1.5 text-[10px]">{
                                        b.checkOutTime.startsWith('2000')
                                            ? '—'
                                            : format(parseISO(b.checkOutTime), 'dd/MM/yy HH:mm')
                                    }</td>
                                    <td className="p-1.5 text-center font-semibold">{b.daysStayed}</td>
                                    <td className="p-1.5 text-right border-l border-gray-200">{b.totalRent.toFixed(0)}</td>
                                    <td className="p-1.5 text-right">{b.extraBedCharges.toFixed(0)}</td>
                                    <td className="p-1.5 text-right">{b.gstAmount.toFixed(0)}</td>
                                    <td className="p-1.5 text-right font-bold">{b.grandTotal.toFixed(0)}</td>
                                    <td className="p-1.5 text-right border-l border-gray-200 text-blue-700">{b.advance.toFixed(0)}</td>
                                    <td className="p-1.5 text-right font-bold text-red-600">{b.balance.toFixed(0)}</td>
                                    <td className="p-1.5 text-right border-l border-gray-200">{b.cash.toFixed(0)}</td>
                                    <td className="p-1.5 text-right">{b.neft.toFixed(0)}</td>
                                    <td className="p-1.5 text-right">{b.creditCard.toFixed(0)}</td>
                                    <td className="p-1.5 text-right">{b.btc.toFixed(0)}</td>
                                </tr>
                            ))}
                            {filteredBills.length === 0 && (
                                <tr>
                                    <td colSpan={17} className="p-10 text-center text-gray-400 italic text-sm">
                                        No records found for {periodLabel}.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot className="border-t-2 border-black font-bold bg-gray-100">
                            <tr>
                                <td colSpan={7} className="p-2 text-right text-xs uppercase tracking-wide">
                                    TOTALS ({totals.count} guests):
                                </td>
                                <td className="p-2 text-right border-l border-gray-300">{totals.totalRent.toFixed(0)}</td>
                                <td className="p-2 text-right">{totals.extraBed.toFixed(0)}</td>
                                <td className="p-2 text-right">{totals.gst.toFixed(0)}</td>
                                <td className="p-2 text-right text-base">{totals.grandTotal.toFixed(0)}</td>
                                <td className="p-2 text-right border-l border-gray-300 text-blue-700">{totals.advance.toFixed(0)}</td>
                                <td className="p-2 text-right text-red-600">{totals.balance.toFixed(0)}</td>
                                <td className="p-2 text-right border-l border-gray-300">{totals.cash.toFixed(0)}</td>
                                <td className="p-2 text-right">{totals.neft.toFixed(0)}</td>
                                <td className="p-2 text-right">{totals.credit.toFixed(0)}</td>
                                <td className="p-2 text-right">{totals.btc.toFixed(0)}</td>
                            </tr>
                        </tfoot>
                    </table>

                    {/* Monthly Revenue Breakdown */}
                    {viewMode === 'monthly' && (
                        <div className="mt-8 grid grid-cols-3 gap-4 text-xs border-t border-dashed border-gray-300 pt-5">
                            <div>
                                <p className="font-bold uppercase tracking-wide mb-2">Revenue Summary</p>
                                <table className="w-full">
                                    <tbody>
                                        <tr><td className="py-0.5">Room Rent</td><td className="text-right font-mono">{fmt(totals.totalRent)}</td></tr>
                                        <tr><td className="py-0.5">Extra Bed</td><td className="text-right font-mono">{fmt(totals.extraBed)}</td></tr>
                                        <tr><td className="py-0.5">GST Collected</td><td className="text-right font-mono">{fmt(totals.gst)}</td></tr>
                                        <tr className="border-t border-gray-300 font-bold"><td className="pt-1">Grand Total</td><td className="text-right font-mono pt-1">{fmt(totals.grandTotal)}</td></tr>
                                    </tbody>
                                </table>
                            </div>
                            <div>
                                <p className="font-bold uppercase tracking-wide mb-2">Payment Collection</p>
                                <table className="w-full">
                                    <tbody>
                                        <tr><td className="py-0.5">Cash</td><td className="text-right font-mono">{fmt(totals.cash)}</td></tr>
                                        <tr><td className="py-0.5">UPI / NEFT</td><td className="text-right font-mono">{fmt(totals.neft)}</td></tr>
                                        <tr><td className="py-0.5">Credit Card</td><td className="text-right font-mono">{fmt(totals.credit)}</td></tr>
                                        <tr><td className="py-0.5">B.T.C</td><td className="text-right font-mono">{fmt(totals.btc)}</td></tr>
                                        <tr className="border-t border-gray-300 font-bold"><td className="pt-1">Advance Received</td><td className="text-right font-mono pt-1">{fmt(totals.advance)}</td></tr>
                                    </tbody>
                                </table>
                            </div>
                            <div>
                                <p className="font-bold uppercase tracking-wide mb-2">Hotel Stamp</p>
                                <div className="border border-dashed border-gray-300 rounded h-20 flex items-center justify-center text-gray-300 text-[10px]">STAMP / SEAL</div>
                                <div className="mt-4 text-gray-400">
                                    <p>Manager: ________________________</p>
                                    <p className="mt-3">Front Desk: ______________________</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {viewMode === 'daily' && (
                        <div className="mt-10 flex justify-between text-xs font-bold uppercase text-gray-500 px-4">
                            <div>Prepared By: ___________________</div>
                            <div>Manager Signature: ___________________</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
