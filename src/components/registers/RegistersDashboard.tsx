"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { SAMPLE_DATE_RANGE } from "@/lib/sampleData";
import { format, isWithinInterval, startOfDay, endOfDay, differenceInMinutes } from "date-fns";
import { Calendar as CalendarIcon, Printer } from "lucide-react";

export default function RegistersDashboard() {
    const { checkIns, checkouts, guests } = useAppStore();

    const [startDate, setStartDate] = useState(SAMPLE_DATE_RANGE.from || format(new Date(), "yyyy-MM-dd"));
    const [endDate, setEndDate] = useState(SAMPLE_DATE_RANGE.to || format(new Date(), "yyyy-MM-dd"));
    const [registerType, setRegisterType] = useState<"CHECKIN" | "CHECKOUT">("CHECKIN");

    const getFilteredCheckIns = () => {
        const start = startOfDay(new Date(startDate));
        const end = endOfDay(new Date(endDate));

        return checkIns.filter(ci => {
            const date = new Date(ci.checkInDate);
            return isWithinInterval(date, { start, end });
        });
    };

    const getFilteredCheckouts = () => {
        const start = startOfDay(new Date(startDate));
        const end = endOfDay(new Date(endDate));

        return checkouts.filter(co => {
            const date = new Date(co.checkOutTime);
            return isWithinInterval(date, { start, end });
        });
    };

    const filteredCI = getFilteredCheckIns();
    const filteredCO = getFilteredCheckouts();

    return (
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-xl flex flex-col p-6 min-h-[calc(100vh-100px)]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => setRegisterType("CHECKIN")} className={`px-4 py-2 font-bold rounded-lg transition-colors ${registerType === "CHECKIN" ? "bg-amber-600 text-white" : "bg-zinc-900 text-zinc-500 hover:bg-zinc-800"}`}>
                        Check-in Register
                    </button>
                    <button onClick={() => setRegisterType("CHECKOUT")} className={`px-4 py-2 font-bold rounded-lg transition-colors ${registerType === "CHECKOUT" ? "bg-emerald-600 text-white" : "bg-zinc-900 text-zinc-500 hover:bg-zinc-800"}`}>
                        Checkout Register
                    </button>
                </div>

                <div className="flex items-center gap-4 bg-zinc-900/50 p-2 rounded-lg border border-zinc-800">
                    <CalendarIcon size={16} className="text-zinc-500" />
                    <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} className="bg-zinc-900 text-sm font-mono text-zinc-300 border border-zinc-800 rounded px-2 py-1 outline-none focus:border-amber-500" />
                    <span className="text-zinc-600 text-sm font-bold">TO</span>
                    <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} className="bg-zinc-900 text-sm font-mono text-zinc-300 border border-zinc-800 rounded px-2 py-1 outline-none focus:border-amber-500" />
                    
                    <div className="w-px h-6 bg-zinc-800 mx-2"></div>
                    <button onClick={()=>window.print()} className="p-2 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors" title="Print Register">
                        <Printer size={16} />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto rounded-lg border border-zinc-800 bg-zinc-950">
                {registerType === "CHECKIN" ? (
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-zinc-900 sticky top-0 font-medium text-zinc-400">
                            <tr>
                                <th className="px-4 py-3">Guest Name</th>
                                <th className="px-4 py-3">Room No</th>
                                <th className="px-4 py-3">Check-in Date/Time</th>
                                <th className="px-4 py-3">Room Type</th>
                                <th className="px-4 py-3">Days</th>
                                <th className="px-4 py-3 text-right">Adv Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/50 text-zinc-300">
                            {filteredCI.map(ci => {
                                const guest = guests.find(g => g.id === ci.guestId);
                                const ciDate = new Date(ci.checkInDate);
                                const coDate = new Date(ci.checkOutDate);
                                const days = differenceInMinutes(coDate, ciDate) / (24*60);
                                return (
                                    <tr key={ci.id} className="hover:bg-zinc-800/50 transition-colors">
                                        <td className="px-4 py-3 font-semibold text-amber-500">{guest?.name || 'Unknown'}</td>
                                        <td className="px-4 py-3 font-mono">{ci.roomId}</td>
                                        <td className="px-4 py-3 text-zinc-400">{format(ciDate, "dd-MMM-yyyy HH:mm")}</td>
                                        <td className="px-4 py-3"><span className="text-[10px] uppercase bg-zinc-800 px-2 py-0.5 rounded">{ci.type}</span></td>
                                        <td className="px-4 py-3">{Math.ceil(days)}</td>
                                        <td className="px-4 py-3 text-right font-mono">₹{ci.advancePaid || 0}</td>
                                    </tr>
                                )
                            })}
                            {filteredCI.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-zinc-600">No Check-ins found for this period.</td></tr>}
                        </tbody>
                        <tfoot className="bg-zinc-900 border-t border-zinc-800 font-bold sticky bottom-0 text-zinc-100">
                            <tr>
                                <td colSpan={5} className="px-4 py-3 text-right">Total Advance Collected:</td>
                                <td className="px-4 py-3 text-right text-amber-500">₹{filteredCI.reduce((acc, ci) => acc + (ci.advancePaid || 0), 0)}</td>
                            </tr>
                        </tfoot>
                    </table>
                ) : (
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-zinc-900 sticky top-0 font-medium text-zinc-400">
                            <tr>
                                <th className="px-4 py-3">Guest Name</th>
                                <th className="px-4 py-3">Room No</th>
                                <th className="px-4 py-3">Checkout Date/Time</th>
                                <th className="px-4 py-3">Payment Mode</th>
                                <th className="px-4 py-3 text-right">Bill Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/50 text-zinc-300">
                            {filteredCO.map(co => (
                                <tr key={co.id} className="hover:bg-zinc-800/50 transition-colors">
                                    <td className="px-4 py-3 font-semibold text-emerald-500">{co.guestName}</td>
                                    <td className="px-4 py-3 font-mono">{co.roomNumber}</td>
                                    <td className="px-4 py-3 text-zinc-400">{format(new Date(co.checkOutTime), "dd-MMM-yyyy HH:mm")}</td>
                                    <td className="px-4 py-3"><span className="text-[10px] font-bold uppercase bg-zinc-800 px-2 py-0.5 rounded">{co.paymentMode}</span></td>
                                    <td className="px-4 py-3 text-right font-mono">₹{co.grandTotal}</td>
                                </tr>
                            ))}
                            {filteredCO.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-zinc-600">No Checkouts found for this period.</td></tr>}
                        </tbody>
                        <tfoot className="bg-zinc-900 border-t border-zinc-800 font-bold sticky bottom-0 text-zinc-100">
                            <tr>
                                <td colSpan={4} className="px-4 py-3 text-right">Total Billing:</td>
                                <td className="px-4 py-3 text-right text-emerald-500">₹{filteredCO.reduce((acc, co) => acc + co.grandTotal, 0).toFixed(2)}</td>
                            </tr>
                        </tfoot>
                    </table>
                )}
            </div>
        </div>
    );
}
