"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { CheckoutRecord, CreditClearanceTransaction } from "@/types";
import { generateUUID } from "@/lib/utils";
import { Search, Save, CreditCard } from "lucide-react";
import { format } from "date-fns";

export default function CreditDashboard() {
    const { checkouts, creditClearances } = useAppStore();

    const creditBills = checkouts.filter((c) => c.balance > 0);

    const [selectedBillId, setSelectedBillId] = useState<string>("");
    const selectedBill = creditBills.find((b) => b.id === selectedBillId) || null;

    const [clearanceData, setClearanceData] = useState({ discount: 0, paid: 0, mode: "CASH", remarks: "" });

    const handleSelectBill = (bill: CheckoutRecord) => {
        setSelectedBillId(bill.id);
        setClearanceData({ discount: 0, paid: bill.balance, mode: "CASH", remarks: "" });
    };

    const handleSaveClearance = () => {
        if (!selectedBill) return;
        const newRecord: CreditClearanceTransaction = {
            id: generateUUID().split("-")[0].toUpperCase(),
            billId: selectedBill.id,
            date: new Date().toISOString(),
            amountCleared: clearanceData.paid,
            discount: clearanceData.discount,
            paymentMode: clearanceData.mode,
            remarks: clearanceData.remarks,
        };
        useAppStore.setState((state) => {
            const mappedCheckouts = state.checkouts.map((c) =>
                c.id === selectedBill.id
                    ? { ...c, balance: c.balance - clearanceData.paid - clearanceData.discount }
                    : c
            );
            return { creditClearances: [...state.creditClearances, newRecord], checkouts: mappedCheckouts };
        });
        setSelectedBillId("");
        setClearanceData({ discount: 0, paid: 0, mode: "CASH", remarks: "" });
        alert("Bill Clearance Processed Successfully!");
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Credit Clearances</h1>
                <p className="text-sm text-zinc-500 mt-0.5">Process clearances for outstanding credit bills.</p>
            </div>

            {/* Clearance Form */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-xl p-6">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-4 mb-6">
                    <CreditCard className="text-blue-500" size={20} />
                    <h2 className="text-lg font-bold uppercase tracking-widest text-zinc-100">Bill Clearance</h2>
                    {selectedBill ? (
                        <span className="ml-auto text-xs bg-blue-500/15 text-blue-400 font-bold px-3 py-1 rounded-full border border-blue-500/20">
                            Clearing: {selectedBill.id}
                        </span>
                    ) : (
                        <span className="ml-auto text-xs text-zinc-600 font-medium">
                            Select a bill from the dropdown below
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left col */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-zinc-500 block mb-1">Select Bill</label>
                            <select
                                value={selectedBillId}
                                onChange={(e) => {
                                    const bill = creditBills.find((b) => b.id === e.target.value);
                                    if (bill) handleSelectBill(bill);
                                    else setSelectedBillId("");
                                }}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="">— Choose a credit bill —</option>
                                {creditBills.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.id} — {b.guestName.replace(/\r/g, " ")} — ₹{b.balance.toFixed(0)}
                                        {b.companyName && b.companyName !== "Individual" ? ` (${b.companyName})` : ""}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-zinc-500 block mb-1">Guest Name</label>
                            <input
                                value={selectedBill?.guestName?.replace(/\r/g, " ") || ""}
                                readOnly
                                className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm text-blue-400 font-medium"
                                placeholder="—"
                            />
                        </div>

                        {selectedBill?.companyName && selectedBill.companyName !== "Individual" && (
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 block mb-1">Company</label>
                                <input
                                    value={selectedBill.companyName}
                                    readOnly
                                    className="w-full bg-zinc-900 border border-amber-500/30 rounded px-3 py-2 text-sm text-amber-400 font-medium"
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 block mb-1">Balance Due</label>
                                <input
                                    value={selectedBill ? `₹${selectedBill.balance.toFixed(0)}` : "—"}
                                    readOnly
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm font-mono text-red-400 font-bold"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 block mb-1">Date</label>
                                <input
                                    type="date"
                                    value={format(new Date(), "yyyy-MM-dd")}
                                    readOnly
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-400"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right col */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 p-4 border border-zinc-800 rounded-lg bg-zinc-900/50">
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 block mb-1">Discount (₹)</label>
                                <input
                                    type="number"
                                    value={clearanceData.discount}
                                    onChange={(e) =>
                                        setClearanceData({
                                            ...clearanceData,
                                            discount: parseInt(e.target.value) || 0,
                                            paid: (selectedBill?.balance || 0) - (parseInt(e.target.value) || 0),
                                        })
                                    }
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm font-mono text-green-400"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 block mb-1">Paid Amount (₹)</label>
                                <input
                                    type="number"
                                    value={clearanceData.paid}
                                    onChange={(e) =>
                                        setClearanceData({ ...clearanceData, paid: parseInt(e.target.value) || 0 })
                                    }
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm font-mono text-emerald-400 font-bold"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-zinc-500 block mb-1">Payment Mode</label>
                            <select
                                value={clearanceData.mode}
                                onChange={(e) => setClearanceData({ ...clearanceData, mode: e.target.value })}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
                            >
                                <option>CASH</option>
                                <option>UPI</option>
                                <option>CREDIT CARD</option>
                                <option>NEFT</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-zinc-500 block mb-1">Remarks</label>
                            <textarea
                                rows={2}
                                value={clearanceData.remarks}
                                onChange={(e) => setClearanceData({ ...clearanceData, remarks: e.target.value })}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm resize-none"
                                placeholder="Optional notes..."
                            />
                        </div>

                        <button
                            onClick={handleSaveClearance}
                            disabled={!selectedBill || clearanceData.paid === 0}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-2.5 rounded-lg flex justify-center items-center gap-2 transition-all"
                        >
                            <Save size={16} /> SAVE CLEARANCE
                        </button>
                    </div>
                </div>
            </div>

            {/* Clearance History */}
            {creditClearances.length > 0 && (
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-xl p-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-4">Clearance History</h3>
                    <div className="space-y-2">
                        {creditClearances.slice().reverse().map((c) => (
                            <div key={c.id} className="flex items-center justify-between text-sm bg-zinc-900 rounded-lg px-4 py-2.5">
                                <span className="font-mono text-xs text-zinc-500">{c.id}</span>
                                <span className="text-zinc-400">Bill: <span className="text-amber-400">{c.billId}</span></span>
                                <span className="text-xs text-zinc-500">{format(new Date(c.date), "dd MMM yyyy")}</span>
                                <span className="font-mono font-bold text-emerald-400">₹{c.amountCleared.toFixed(0)}</span>
                                <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">{c.paymentMode}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
