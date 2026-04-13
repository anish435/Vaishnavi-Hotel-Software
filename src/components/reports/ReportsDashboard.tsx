'use client';

import { useState, useMemo, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { format, parseISO, isSameDay } from 'date-fns';
import { useReactToPrint } from 'react-to-print';
import { Printer, Calendar } from 'lucide-react';

export default function ReportsDashboard() {
    const { checkouts } = useAppStore();
    const [reportDate, setReportDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Daily_Summary_Report_${reportDate}`,
    });

    const dailyBills = useMemo(() => {
        return checkouts.filter(c => isSameDay(parseISO(c.checkOutTime), parseISO(reportDate)));
    }, [checkouts, reportDate]);

    const aggregates = useMemo(() => {
        return {
            totalRent: dailyBills.reduce((acc, c) => acc + c.totalRent, 0),
            extraBed: dailyBills.reduce((acc, c) => acc + c.extraBedCharges, 0),
            gst: dailyBills.reduce((acc, c) => acc + c.gstAmount, 0),
            grandTotal: dailyBills.reduce((acc, c) => acc + c.grandTotal, 0),
            advance: dailyBills.reduce((acc, c) => acc + c.advance, 0),
            balance: dailyBills.reduce((acc, c) => acc + c.balance, 0),
            cash: dailyBills.reduce((acc, c) => acc + c.cash, 0),
            neft: dailyBills.reduce((acc, c) => acc + c.neft, 0),
            credit: dailyBills.reduce((acc, c) => acc + c.creditCard, 0),
            btc: dailyBills.reduce((acc, c) => acc + c.btc, 0),
        };
    }, [dailyBills]);

    return (
        <div className="space-y-6">
            
            {/* Control Strip (Hidden in Print) */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1">Summary Reports</h1>
                    <p className="text-sm text-zinc-500">Generate end-of-day closure reports for front-desk audits.</p>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 bg-white dark:bg-[#0c0c0e] p-2 border border-zinc-200 dark:border-zinc-800/50 rounded-xl shadow-sm">
                        <Calendar size={16} className="text-zinc-400 ml-2" />
                        <input 
                            type="date" 
                            value={reportDate} 
                            onChange={e => setReportDate(e.target.value)}
                            className="bg-transparent text-sm focus:outline-none dark:text-zinc-200 pr-2 font-medium"
                        />
                    </div>
                    <button 
                        onClick={() => handlePrint()}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg flex items-center gap-2"
                    >
                        <Printer size={18} /> Print Record
                    </button>
                </div>
            </div>

            {/* Print Area */}
            <div className="bg-white dark:bg-white text-black overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm print:border-none print:shadow-none print:rounded-none">
                <style dangerouslySetInnerHTML={{__html: `
                    @media print {
                        body { background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        @page { size: A4 landscape; margin: 10mm; }
                        * { color: black !important; border-color: #e5e7eb !important; }
                    }
                `}} />
                
                <div ref={printRef} className="p-8 print:p-0 min-w-[1200px]">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-black uppercase tracking-widest">Vaishnavi Inn</h2>
                        <p className="text-lg font-bold text-gray-600 uppercase border-b-2 border-dashed border-gray-300 pb-4 mt-1 inline-block">
                            Daily Summary Report — {format(parseISO(reportDate), 'dd MMM yyyy')}
                        </p>
                    </div>

                    <table className="w-full text-left text-xs border-collapse">
                        <thead>
                            <tr className="border-b-2 border-black">
                                <th className="p-2 font-bold w-12">R.No</th>
                                <th className="p-2 font-bold w-32">Guest Name</th>
                                <th className="p-2 font-bold w-32">Company</th>
                                <th className="p-2 font-bold">In</th>
                                <th className="p-2 font-bold">Out</th>
                                <th className="p-2 font-bold text-center">Stay</th>
                                <th className="p-2 font-bold text-right border-l">Rent</th>
                                <th className="p-2 font-bold text-right">E.Bed</th>
                                <th className="p-2 font-bold text-right">GST</th>
                                <th className="p-2 font-bold text-right">Total</th>
                                <th className="p-2 font-bold text-right border-l">Adv</th>
                                <th className="p-2 font-bold text-right">Bal</th>
                                <th className="p-2 font-bold text-right border-l">Cash</th>
                                <th className="p-2 font-bold text-right">UPI/NEFT</th>
                                <th className="p-2 font-bold text-right">Card</th>
                                <th className="p-2 font-bold text-right">BTC</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {dailyBills.map((b) => (
                                <tr key={b.id} className="hover:bg-gray-50">
                                    <td className="p-2 font-mono">{b.roomNumber}</td>
                                    <td className="p-2">{b.guestName.slice(0,18)}</td>
                                    <td className="p-2">{b.companyName.slice(0,15)}</td>
                                    <td className="p-2 text-[10px]">{format(parseISO(b.checkInTime), "dd/MM HH:mm")}</td>
                                    <td className="p-2 text-[10px]">{format(parseISO(b.checkOutTime), "dd/MM HH:mm")}</td>
                                    <td className="p-2 text-center">{b.daysStayed}</td>
                                    <td className="p-2 text-right border-l">{b.totalRent}</td>
                                    <td className="p-2 text-right">{b.extraBedCharges}</td>
                                    <td className="p-2 text-right">{b.gstAmount}</td>
                                    <td className="p-2 text-right font-bold">{b.grandTotal}</td>
                                    <td className="p-2 text-right border-l">{b.advance}</td>
                                    <td className="p-2 text-right font-bold text-red-600">{b.balance}</td>
                                    <td className="p-2 text-right border-l">{b.cash}</td>
                                    <td className="p-2 text-right">{b.neft}</td>
                                    <td className="p-2 text-right">{b.creditCard}</td>
                                    <td className="p-2 text-right">{b.btc}</td>
                                </tr>
                            ))}
                            {dailyBills.length === 0 && (
                                <tr>
                                    <td colSpan={16} className="p-8 text-center text-gray-500 italic">
                                        No bills generated on this date.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot className="border-t-2 border-black font-bold bg-gray-50">
                            <tr>
                                <td colSpan={6} className="p-3 text-right">GRAND AGGREGATES:</td>
                                <td className="p-3 text-right border-l">{aggregates.totalRent}</td>
                                <td className="p-3 text-right">{aggregates.extraBed}</td>
                                <td className="p-3 text-right">{aggregates.gst}</td>
                                <td className="p-3 text-right">{aggregates.grandTotal}</td>
                                <td className="p-3 text-right border-l">-</td>
                                <td className="p-3 text-right">{aggregates.balance}</td>
                                <td className="p-3 text-right border-l">{aggregates.cash}</td>
                                <td className="p-3 text-right">{aggregates.neft}</td>
                                <td className="p-3 text-right">{aggregates.credit}</td>
                                <td className="p-3 text-right">{aggregates.btc}</td>
                            </tr>
                        </tfoot>
                    </table>
                    
                    <div className="mt-12 flex justify-between text-xs font-bold uppercase text-gray-500 px-8">
                        <div>Prepared By: ___________________</div>
                        <div>Manager Signature: ___________________</div>
                    </div>
                </div>
            </div>

        </div>
    );
}
