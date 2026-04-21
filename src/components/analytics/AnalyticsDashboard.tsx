'use client';

import { useAppStore } from '@/lib/store';
import { SAMPLE_DATE_RANGE } from '@/lib/sampleData';
import { useMemo, useState } from 'react';
import { format, parseISO, isAfter, isBefore, subDays } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { IndianRupee, Users, TrendingUp, Calendar as CalIcon, Building2, FileText } from 'lucide-react';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function AnalyticsDashboard() {
    const { checkouts, rooms } = useAppStore();
    const [dateRange, setDateRange] = useState({
        from: SAMPLE_DATE_RANGE.from || format(subDays(new Date(), 30), 'yyyy-MM-dd'),
        to: SAMPLE_DATE_RANGE.to || format(new Date(), 'yyyy-MM-dd')
    });

    // 1. Filter Checkouts By Date Range
    const filteredCheckouts = useMemo(() => {
        return checkouts.filter(c => {
            const checkoutDate = parseISO(c.checkOutTime);
            return isAfter(checkoutDate, subDays(parseISO(dateRange.from), 1)) && 
                   isBefore(checkoutDate, addDays(parseISO(dateRange.to), 1));
        });
    }, [checkouts, dateRange]);

    // Helpers
    function addDays(date: Date, days: number) {
      const result = new Date(date);
      result.setDate(result.getDate() + days);
      return result;
    }

    // 2. Compute 8 KPI Cards
    const totalRevenue = filteredCheckouts.reduce((acc, c) => acc + c.grandTotal, 0);
    const totalBills = filteredCheckouts.length;
    const uniqueGuests = new Set(filteredCheckouts.map(c => c.guestName)).size;
    const avgStay = totalBills > 0 ? (filteredCheckouts.reduce((acc, c) => acc + c.daysStayed, 0) / totalBills) : 0;
    const avgBill = totalBills > 0 ? totalRevenue / totalBills : 0;
    const outstandingBalances = filteredCheckouts.reduce((acc, c) => acc + c.balance, 0);
    const totalGst = filteredCheckouts.reduce((acc, c) => acc + c.gstAmount, 0);
    
    const totalNightsAvailable = rooms.length * 30; // Approx month base logic, can abstract correctly later
    const totalNightsOccupied = filteredCheckouts.reduce((acc, c) => acc + c.daysStayed, 0);
    const occupancyRate = (totalNightsOccupied / totalNightsAvailable) * 100;

    // 3. Compute Chart Series (Revenue Over Time)
    const revenueOverTime = useMemo(() => {
        const map = new Map<string, number>();
        filteredCheckouts.forEach(c => {
            const dateStr = format(parseISO(c.checkOutTime), 'dd MMM');
            map.set(dateStr, (map.get(dateStr) || 0) + c.grandTotal);
        });
        return Array.from(map.entries())
            .map(([date, revenue]) => ({ date, revenue }))
            .sort((a,b) => parseISO(`2000 ${a.date}`).getTime() - parseISO(`2000 ${b.date}`).getTime()); // Naive sort
    }, [filteredCheckouts]);

    // 4. Payment Mode Breakdown Donut
    const paymentBreakdown = useMemo(() => {
        const sums = { 'Cash': 0, 'UPI': 0, 'Credit Card': 0, 'NEFT': 0, 'B.T.C': 0 };
        filteredCheckouts.forEach(c => {
            sums['Cash'] += c.cash;
            sums['UPI'] += c.neft; // Using NEFT payload tracking for UPI as well
            sums['Credit Card'] += c.creditCard;
            sums['B.T.C'] += c.btc;
        });
        return Object.entries(sums).filter(([_, val]) => val > 0).map(([name, value]) => ({ name, value }));
    }, [filteredCheckouts]);

    // 5. Room Performance Table
    const roomPerformance = useMemo(() => {
        const perf: Record<string, any> = {};
        filteredCheckouts.forEach(c => {
            if (!perf[c.roomNumber]) perf[c.roomNumber] = { room: c.roomNumber, bookings: 0, nights: 0, rev: 0, balance: 0 };
            perf[c.roomNumber].bookings += 1;
            perf[c.roomNumber].nights += c.daysStayed;
            perf[c.roomNumber].rev += c.grandTotal;
            perf[c.roomNumber].balance += c.balance;
        });
        return Object.values(perf).sort((a, b) => b.rev - a.rev).slice(0, 5); // Top 5
    }, [filteredCheckouts]);

    // 6. Corporate Clients
    const corporateClients = useMemo(() => {
        const corp: Record<string, any> = {};
        filteredCheckouts.filter(c => c.companyName && c.companyName !== 'Individual').forEach(c => {
            if (!corp[c.companyName]) corp[c.companyName] = { name: c.companyName, gst: c.companyGst, bills: 0, rev: 0, balance: 0, lastCheckOut: c.checkOutTime };
            corp[c.companyName].bills += 1;
            corp[c.companyName].rev += c.grandTotal;
            corp[c.companyName].balance += c.balance;
            if (isAfter(parseISO(c.checkOutTime), parseISO(corp[c.companyName].lastCheckOut))) {
                corp[c.companyName].lastCheckOut = c.checkOutTime;
            }
        });
        return Object.values(corp).sort((a, b) => b.rev - a.rev).slice(0, 5);
    }, [filteredCheckouts]);


    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1">Analytics Engine</h1>
                    <p className="text-sm text-zinc-500">Visual breakdown of your hotel's financial health.</p>
                </div>
                
                {/* Date Controls */}
                <div className="flex items-center gap-3 bg-white dark:bg-[#0c0c0e] p-2 border border-zinc-200 dark:border-zinc-800/50 rounded-xl shadow-sm">
                    <CalIcon size={16} className="text-zinc-400 ml-2" />
                    <input 
                        type="date" 
                        value={dateRange.from} 
                        onChange={e => setDateRange({...dateRange, from: e.target.value})}
                        className="bg-transparent text-sm focus:outline-none dark:text-zinc-200"
                    />
                    <span className="text-zinc-400">to</span>
                    <input 
                        type="date" 
                        value={dateRange.to} 
                        onChange={e => setDateRange({...dateRange, to: e.target.value})}
                        className="bg-transparent text-sm focus:outline-none dark:text-zinc-200 pr-2"
                    />
                </div>
            </div>

            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
               {[
                   { label: 'Total Revenue', val: `₹${totalRevenue.toLocaleString()}`, icon: IndianRupee, col: 'col-span-2' },
                   { label: 'Bills Generated', val: totalBills, icon: FileText, col: 'col-span-1' },
                   { label: 'Unique Guests', val: uniqueGuests, icon: Users, col: 'col-span-1' },
                   { label: 'Avg Stay', val: `${avgStay.toFixed(1)} N`, icon: TrendingUp, col: 'col-span-1' },
                   { label: 'Avg Bill', val: `₹${Math.round(avgBill)}`, icon: IndianRupee, col: 'col-span-1' },
                   { label: 'GST Collected', val: `₹${totalGst.toLocaleString()}`, icon: Building2, col: 'col-span-2' },
               ].map((k, i) => (
                   <div key={i} className={`bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800/50 p-4 rounded-xl shadow-sm ${k.col}`}>
                       <div className="flex items-center gap-2 mb-2 text-zinc-500">
                           <k.icon size={14} />
                           <span className="text-xs font-semibold uppercase">{k.label}</span>
                       </div>
                       <p className="text-2xl font-bold tracking-tight">{k.val}</p>
                   </div>
               ))}
            </div>

            {/* Oustanding Alert Box */}
            {outstandingBalances > 0 && (
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
                        <TrendingUp size={20} />
                        <div>
                            <h3 className="font-bold">Outstanding Balances Triggered</h3>
                            <p className="text-sm">You have unsettled ledgers amounting to ₹{outstandingBalances.toLocaleString()}</p>
                        </div>
                    </div>
                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold shadow hover:bg-red-700">Collect Deficits</button>
                </div>
            )}

            {/* Graphs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="lg:col-span-2 bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800/50 p-6 rounded-xl shadow-sm">
                    <h3 className="text-base font-bold mb-6">Revenue Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueOverTime}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `₹${v}`} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
                                    itemStyle={{ color: '#3b82f6' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800/50 p-6 rounded-xl shadow-sm">
                    <h3 className="text-base font-bold mb-6">Settlement Breakdown</h3>
                    <div className="h-48 flex justify-center items-center">
                        {paymentBreakdown.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={paymentBreakdown} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {paymentBreakdown.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <span className="text-zinc-500 text-sm">No transaction splits found securely.</span>
                        )}
                    </div>
                    {/* Donut Legend */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                        {paymentBreakdown.map((p, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs">
                                <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></span>
                                <span className="text-zinc-600 dark:text-zinc-400">{p.name} <span className="font-bold">({Math.round((p.value/totalRevenue)*100)}%)</span></span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tables Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800/50 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-zinc-100 dark:border-zinc-800/50">
                        <h3 className="text-base font-bold">Top Performing Rooms</h3>
                    </div>
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                            <tr>
                                <th className="px-4 py-2">Room</th>
                                <th className="px-4 py-2">Bookings</th>
                                <th className="px-4 py-2">Stayed</th>
                                <th className="px-4 py-2">Revenue</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/50">
                            {roomPerformance.map(r => (
                                <tr key={r.room} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30">
                                    <td className="px-4 py-2 font-mono font-medium">{r.room}</td>
                                    <td className="px-4 py-2">{r.bookings}</td>
                                    <td className="px-4 py-2">{r.nights} N</td>
                                    <td className="px-4 py-2 font-bold text-green-600 dark:text-green-500">₹{r.rev}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800/50 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-zinc-100 dark:border-zinc-800/50">
                        <h3 className="text-base font-bold">Top Corporate Clients</h3>
                    </div>
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                            <tr>
                                <th className="px-4 py-2">Company</th>
                                <th className="px-4 py-2">GST</th>
                                <th className="px-4 py-2">Revenue</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/50">
                            {corporateClients.map(c => (
                                <tr key={c.name} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30">
                                    <td className="px-4 py-2 font-medium">{c.name.slice(0, 20)}</td>
                                    <td className="px-4 py-2 font-mono text-xs">{c.gst}</td>
                                    <td className="px-4 py-2 font-bold text-blue-600 dark:text-blue-500">₹{c.rev}</td>
                                </tr>
                            ))}
                            {corporateClients.length === 0 && (
                                <tr><td colSpan={3} className="p-4 text-center text-zinc-500">No GST-enabled checkouts found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
        </div>
    );
}
