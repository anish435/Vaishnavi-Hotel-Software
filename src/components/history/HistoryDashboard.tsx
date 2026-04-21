'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { CheckoutRecord } from '@/types';
import { format, parseISO } from 'date-fns';
import BillDetailModal from './BillDetailModal';
import { ArrowUpDown, Search, Filter } from 'lucide-react';

export default function HistoryDashboard() {
    const { checkouts, rooms, seedMockCheckouts } = useAppStore();
    const [selectedBill, setSelectedBill] = useState<CheckoutRecord | null>(null);

    // Filters state
    const [searchQuery, setSearchQuery] = useState('');
    const [paymentFilter, setPaymentFilter] = useState('All');
    const [balanceFilter, setBalanceFilter] = useState('All');

    // Sorting state
    const [sortField, setSortField] = useState<keyof CheckoutRecord>('checkOutTime');
    const [sortAsc, setSortAsc] = useState(false);

    const handleSort = (field: keyof CheckoutRecord) => {
        if (sortField === field) {
            setSortAsc(!sortAsc);
        } else {
            setSortField(field);
            setSortAsc(true);
        }
    };

    const sortedData = [...checkouts]
        .filter(b => {
             // Search
             if (searchQuery) {
                 const query = searchQuery.toLowerCase();
                 return b.guestName.toLowerCase().includes(query) || b.roomNumber.includes(query) || b.companyName.toLowerCase().includes(query);
             }
             return true;
        })
        .filter(b => paymentFilter === 'All' ? true : b.paymentMode === paymentFilter)
        .filter(b => {
            if (balanceFilter === 'Fully Paid') return b.balance === 0;
            if (balanceFilter === 'Outstanding') return b.balance > 0;
            return true;
        })
        .sort((a, b) => {
            const valA = a[sortField];
            const valB = b[sortField];
            
            if (typeof valA === 'string' && typeof valB === 'string') {
                return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
            }
            if (typeof valA === 'number' && typeof valB === 'number') {
                return sortAsc ? valA - valB : valB - valA;
            }
            return 0;
        });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1">Sales History</h1>
                    <p className="text-sm text-zinc-500">Permanent cryptographic ledger of all checked-out bills.</p>
                </div>
                <div className="flex bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-lg items-center gap-2">
                    <button 
                        onClick={() => seedMockCheckouts()} 
                        className="px-4 py-1.5 text-sm font-bold bg-amber-500 text-white shadow-sm rounded-md hover:bg-amber-600 transition-colors"
                    >
                        Reload Sample Data
                    </button>
                    <button className="px-4 py-1.5 text-sm font-medium bg-white dark:bg-zinc-700 shadow-sm rounded-md">List View</button>
                    <button className="px-4 py-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white">By Room</button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-[#0c0c0e] p-4 rounded-xl border border-zinc-200 dark:border-zinc-800/50 shadow-sm flex flex-wrap gap-4 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-2.5 text-zinc-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="Search name, room, company..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
                <div className="w-auto">
                    <select 
                        value={paymentFilter}
                        onChange={e => setPaymentFilter(e.target.value)}
                        className="px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-none"
                    >
                        <option value="All">All Payments</option>
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="NEFT">NEFT</option>
                        <option value="B.T.C">B.T.C</option>
                    </select>
                </div>
                <div className="w-auto">
                    <select 
                        value={balanceFilter}
                        onChange={e => setBalanceFilter(e.target.value)}
                        className="px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-none"
                    >
                        <option value="All">All Balances</option>
                        <option value="Fully Paid">Fully Paid</option>
                        <option value="Outstanding">Outstanding</option>
                    </select>
                </div>
            </div>

            {/* Massive Data Table Container */}
            <div className="bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800/50 rounded-xl shadow-sm overflow-hidden flex flex-col h-[calc(100vh-250px)]">
                <div className="overflow-auto flex-1">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 sticky top-0 z-10 font-medium">
                            <tr>
                                <th className="px-4 py-3 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => handleSort('roomNumber')}><div className="flex items-center gap-1">Room <ArrowUpDown size={12}/></div></th>
                                <th className="px-4 py-3 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => handleSort('guestName')}><div className="flex items-center gap-1">Guest Name <ArrowUpDown size={12}/></div></th>
                                <th className="px-4 py-3 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => handleSort('checkOutTime')}><div className="flex items-center gap-1">Checkout Date <ArrowUpDown size={12}/></div></th>
                                <th className="px-4 py-3 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => handleSort('companyName')}><div className="flex items-center gap-1">Company <ArrowUpDown size={12}/></div></th>
                                <th className="px-4 py-3 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => handleSort('grandTotal')}><div className="flex items-center gap-1">Grand Total <ArrowUpDown size={12}/></div></th>
                                <th className="px-4 py-3 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => handleSort('balance')}><div className="flex items-center gap-1">Balance <ArrowUpDown size={12}/></div></th>
                                <th className="px-4 py-3 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => handleSort('paymentMode')}><div className="flex items-center gap-1">Mode <ArrowUpDown size={12}/></div></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/50">
                            {sortedData.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">No checkout history found matching criteria.</td>
                                </tr>
                            ) : sortedData.map((row) => (
                                <tr 
                                    key={row.id} 
                                    onClick={() => setSelectedBill(row)}
                                    className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30 cursor-pointer transition-colors group"
                                >
                                    <td className="px-4 py-3 font-mono font-medium">{row.roomNumber}</td>
                                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{row.guestName}</td>
                                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{format(parseISO(row.checkOutTime), "dd MMM yyyy")}</td>
                                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{row.companyName}</td>
                                    <td className="px-4 py-3 font-mono">₹{row.grandTotal}</td>
                                    <td className="px-4 py-3">
                                        {row.balance > 0 ? (
                                            <span className="text-red-600 font-bold bg-red-50 dark:bg-red-900/30 px-2 py-0.5 rounded">₹{row.balance}</span>
                                        ) : (
                                            <span className="text-green-600 font-bold bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded">₹0</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold rounded text-zinc-600 dark:text-zinc-300">
                                            {row.paymentMode}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <BillDetailModal bill={selectedBill} onClose={() => setSelectedBill(null)} />
        </div>
    );
}
