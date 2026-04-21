"use client";

import { useAppStore } from "@/lib/store";
import { Printer, Building2, FileText, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function CreditBillsDashboard() {
    const { checkouts } = useAppStore();

    const creditBills = checkouts.filter((c) => c.balance > 0);
    const totalCredit = creditBills.reduce((acc, c) => acc + c.balance, 0);
    const companyCreditBills = creditBills.filter((c) => c.companyName && c.companyName !== "Individual" && c.companyName !== "");
    const individualCreditBills = creditBills.filter((c) => !c.companyName || c.companyName === "Individual" || c.companyName === "");

    return (
        <div className="space-y-5">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Credit Bills</h1>
                    <p className="text-sm text-zinc-500 mt-0.5">
                        {creditBills.length} outstanding bill{creditBills.length !== 1 ? "s" : ""} · Total due:{" "}
                        <span className="text-red-500 font-bold">₹{totalCredit.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                    </p>
                </div>
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors text-sm font-medium"
                >
                    <Printer size={16} /> Print
                </button>
            </div>

            {/* Bills Table */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-xl overflow-hidden">

                {/* Company Bills */}
                {companyCreditBills.length > 0 && (
                    <>
                        <div className="flex items-center gap-2 px-5 py-3 bg-amber-500/10 border-b border-amber-500/20">
                            <Building2 size={15} className="text-amber-500" />
                            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                                Company / B.T.C Bills ({companyCreditBills.length})
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Bill No</th>
                                        <th className="px-4 py-3 font-semibold">Guest Name</th>
                                        <th className="px-4 py-3 font-semibold">Company</th>
                                        <th className="px-4 py-3 font-semibold">GST No</th>
                                        <th className="px-4 py-3 font-semibold">Room</th>
                                        <th className="px-4 py-3 font-semibold">Check-Out</th>
                                        <th className="px-4 py-3 font-semibold text-right">Total Bill</th>
                                        <th className="px-4 py-3 font-semibold text-right">Balance Due</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/50">
                                    {companyCreditBills.map((bill) => (
                                        <tr key={bill.id} className="hover:bg-zinc-900/60 transition-colors">
                                            <td className="px-4 py-3 font-mono text-xs text-zinc-500">{bill.id}</td>
                                            <td className="px-4 py-3 font-semibold text-zinc-100">{bill.guestName.replace(/\r/g, " ")}</td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-400 text-xs font-semibold px-2.5 py-1 rounded-full">
                                                    <Building2 size={11} />
                                                    {bill.companyName}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs font-mono text-zinc-500">{bill.companyGst || "—"}</td>
                                            <td className="px-4 py-3 font-mono text-zinc-400">{bill.roomNumber}</td>
                                            <td className="px-4 py-3 text-xs text-zinc-400">
                                                {bill.checkOutTime.startsWith("2000") ? "—" : format(new Date(bill.checkOutTime), "dd MMM yyyy")}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono text-zinc-300">₹{bill.grandTotal.toFixed(0)}</td>
                                            <td className="px-4 py-3 text-right font-mono font-bold text-red-400">₹{bill.balance.toFixed(0)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* Individual Bills */}
                {individualCreditBills.length > 0 && (
                    <>
                        <div className={`flex items-center gap-2 px-5 py-3 bg-zinc-800/40 border-b border-zinc-800 ${companyCreditBills.length > 0 ? "border-t" : ""}`}>
                            <FileText size={15} className="text-zinc-400" />
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                                Individual Bills ({individualCreditBills.length})
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Bill No</th>
                                        <th className="px-4 py-3 font-semibold">Guest Name</th>
                                        <th className="px-4 py-3 font-semibold">Room</th>
                                        <th className="px-4 py-3 font-semibold">Check-Out</th>
                                        <th className="px-4 py-3 font-semibold text-right">Total Bill</th>
                                        <th className="px-4 py-3 font-semibold text-right">Balance Due</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/50">
                                    {individualCreditBills.map((bill) => (
                                        <tr key={bill.id} className="hover:bg-zinc-900/60 transition-colors">
                                            <td className="px-4 py-3 font-mono text-xs text-zinc-500">{bill.id}</td>
                                            <td className="px-4 py-3 font-semibold text-zinc-100">{bill.guestName.replace(/\r/g, " ")}</td>
                                            <td className="px-4 py-3 font-mono text-zinc-400">{bill.roomNumber}</td>
                                            <td className="px-4 py-3 text-xs text-zinc-400">
                                                {bill.checkOutTime.startsWith("2000") ? "—" : format(new Date(bill.checkOutTime), "dd MMM yyyy")}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono text-zinc-300">₹{bill.grandTotal.toFixed(0)}</td>
                                            <td className="px-4 py-3 text-right font-mono font-bold text-red-400">₹{bill.balance.toFixed(0)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* Empty State */}
                {creditBills.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-zinc-600">
                        <AlertCircle size={32} />
                        <p className="font-semibold">No pending credit bills.</p>
                        <p className="text-xs">All balances have been cleared.</p>
                    </div>
                )}

                {/* Total Footer */}
                {creditBills.length > 0 && (
                    <div className="border-t border-zinc-800 bg-zinc-900/80 px-5 py-3 flex items-center justify-between">
                        <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Total Outstanding</span>
                        <span className="text-xl font-black font-mono text-red-500">
                            ₹{totalCredit.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
