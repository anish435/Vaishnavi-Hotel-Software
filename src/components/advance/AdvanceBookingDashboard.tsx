"use client";

import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { AdvanceBookingReceipt } from "./AdvanceBookingReceipt";
import { AdvanceBooking } from "@/types";
import { useAppStore } from "@/lib/store";
import { generateUUID } from "@/lib/utils";
import { Calendar, Save, Printer, User, Phone, MapPin } from "lucide-react";
import { usePersistentForm } from "@/hooks/usePersistentForm";

export default function AdvanceBookingDashboard() {
    const { advanceBookings, rooms, checkIns } = useAppStore();

    const now = new Date();
    const localDateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const [formData, setFormData, clearDraft] = usePersistentForm('advanceBookingDraft', {
        guestName: "",
        phone: "",
        address: "",
        idProofType: "Aadhaar",
        idProofNumber: "",
        checkInDate: "",
        checkInTime: "12:00",
        days: 1,
        roomsCount: 1,
        roomType: "SINGLE",
        assignedRoomNo: "",
        advancePaid: 0,
        advanceDate: new Date().toISOString().split("T")[0],
        paymentMode: "CASH"
    });

    const printRef = useRef<HTMLDivElement>(null);
    const handlePrintPreview = useReactToPrint({
        contentRef: printRef,
        documentTitle: 'Advance_Receipt_Preview'
    });

    const getAvailableRooms = () => {
        const filteredRooms = rooms.filter(r => r.type === formData.roomType);
        if (!formData.checkInDate) return filteredRooms;

        try {
            const reqStart = new Date(`${formData.checkInDate}T${formData.checkInTime}`);
            const reqEnd = new Date(reqStart);
            reqEnd.setDate(reqEnd.getDate() + (formData.days || 1));

            return filteredRooms.filter(room => {
                const activeCheckIn = checkIns.find(c => c.roomId === room.id && c.status === 'ACTIVE');
                if (activeCheckIn) {
                    const cOut = new Date(activeCheckIn.checkOutDate);
                    if (cOut > reqStart) return false;
                }

                const overlappingAdvance = advanceBookings.find(b => {
                    if (b.status !== 'PENDING' || b.assignedRoomNo !== room.id) return false;
                    const bStart = new Date(b.checkInDate);
                    const bEnd = new Date(bStart);
                    bEnd.setDate(bEnd.getDate() + b.days);
                    return (reqStart < bEnd) && (reqEnd > bStart);
                });

                if (overlappingAdvance) return false;
                return true;
            });
        } catch(e) {
            return filteredRooms;
        }
    };
    
    const availableRooms = getAvailableRooms();

    const handleSave = () => {
        if(!formData.guestName || !formData.checkInDate) return alert("Required fields missing");

        if (formData.checkInDate === localDateStr && formData.checkInTime < currentTimeStr) {
            return alert("Check-in time cannot be in the past for today's bookings.");
        }

        const booking: AdvanceBooking = {
            id: 'ADV-' + generateUUID().split('-')[0].toUpperCase(),
            guestName: formData.guestName,
            phone: formData.phone,
            address: formData.address,
            idProofType: formData.idProofType,
            idProofNumber: formData.idProofNumber,
            checkInDate: `${formData.checkInDate}T${formData.checkInTime}:00.000Z`,
            days: formData.days,
            roomsCount: formData.roomsCount,
            roomType: formData.roomType,
            assignedRoomNo: formData.assignedRoomNo,
            advancePaid: formData.advancePaid,
            advanceDate: new Date(formData.advanceDate).toISOString(),
            paymentMode: formData.paymentMode,
            status: 'PENDING'
        };

        useAppStore.setState(state => ({
            advanceBookings: [...state.advanceBookings, booking]
        }));
        
        alert("Advance Booking Saved!");
        clearDraft();
    };

    return (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-xl flex flex-col p-8">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-4 mb-6">
                    <Calendar className="text-emerald-500" />
                    <h2 className="text-xl font-bold uppercase tracking-widest text-zinc-100">Advance Booking Registration</h2>
                </div>

                <div className="space-y-6">
                    <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800/50 pb-2">Guest Profile</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Guest Name *</label>
                            <input value={formData.guestName} onChange={e=>setFormData({...formData, guestName: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Phone No *</label>
                            <input value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500" />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-zinc-400 block mb-1">Address</label>
                        <input value={formData.address} onChange={e=>setFormData({...formData, address: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div className="grid grid-cols-[1fr_2fr] gap-4">
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">ID Proof</label>
                            <select value={formData.idProofType} onChange={e=>setFormData({...formData, idProofType: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm">
                                <option>Aadhaar</option>
                                <option>PAN</option>
                                <option>Passport</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">ID Number</label>
                            <input value={formData.idProofNumber} onChange={e=>setFormData({...formData, idProofNumber: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm uppercase font-mono" />
                        </div>
                    </div>

                    <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800/50 pb-2 mt-8">Stay Requirements</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Check-in Date *</label>
                            <input type="date" min={localDateStr} value={formData.checkInDate} onChange={e=>setFormData({...formData, checkInDate: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm font-mono text-zinc-300" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Time</label>
                            <input type="time" min={formData.checkInDate === localDateStr ? currentTimeStr : undefined} value={formData.checkInTime} onChange={e=>setFormData({...formData, checkInTime: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm font-mono text-zinc-300" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Days</label>
                            <input type="number" min={1} value={formData.days || ''} onChange={e=>{
                                const val = parseInt(e.target.value);
                                setFormData({...formData, days: isNaN(val) ? 0 : val});
                            }} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">No. Rooms</label>
                            <input type="number" min={1} value={formData.roomsCount || ''} onChange={e=>{
                                const val = parseInt(e.target.value);
                                setFormData({...formData, roomsCount: isNaN(val) ? 0 : val});
                            }} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Room Type</label>
                            <select value={formData.roomType} onChange={e=>setFormData({...formData, roomType: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm">
                                <option>SINGLE</option>
                                <option>EXECUTIVE</option>
                                <option>PREMIUM</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Assign Room No (Opt)</label>
                            <select value={formData.assignedRoomNo} onChange={e=>setFormData({...formData, assignedRoomNo: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm font-mono text-zinc-300">
                                <option value="">Auto-Assign Later</option>
                                {availableRooms.map(r => (
                                    <option key={r.id} value={r.id}>{r.id} (Available)</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800/50 pb-2 mt-8">Advance Payment Tracker</h3>
                    <div className="grid grid-cols-3 gap-4 border border-emerald-500/20 bg-emerald-500/5 p-4 rounded-xl">
                        <div>
                            <label className="text-xs font-bold text-emerald-500 block mb-1">Advance Amount (₹)</label>
                            <input type="number" value={formData.advancePaid || ''} onChange={e=>{
                                const val = parseInt(e.target.value);
                                setFormData({...formData, advancePaid: isNaN(val) ? 0 : val});
                            }} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm font-mono font-bold text-emerald-400" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-emerald-500/70 block mb-1">Payment Date</label>
                            <input type="date" value={formData.advanceDate} onChange={e=>setFormData({...formData, advanceDate: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm font-mono" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-emerald-500/70 block mb-1">Payment Mode</label>
                            <select value={formData.paymentMode} onChange={e=>setFormData({...formData, paymentMode: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-sm">
                                <option>CASH</option>
                                <option>UPI</option>
                                <option>CREDIT CARD</option>
                                <option>NEFT</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button type="button" onClick={() => handlePrintPreview()} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2 px-6 rounded flex items-center gap-2 transition-colors">
                            <Printer size={16} /> Print Receipt
                        </button>
                        <button type="button" onClick={handleSave} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/50 font-bold py-2 px-6 rounded flex items-center justify-center gap-2 transition-transform active:scale-[0.98]">
                            <Save size={16} /> SAVE ADVANCE BOOKING
                        </button>
                    </div>
                </div>
            </div>

            {/* LIVE ADVANCE BOOKINGS LIST */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col h-[calc(100vh-100px)]">
                <h3 className="font-bold text-zinc-400 mb-4 px-2 uppercase text-xs tracking-wider">Upcoming Bookings Queue</h3>
                <div className="flex-1 overflow-y-auto space-y-3">
                    {advanceBookings.filter(b => b.status === 'PENDING').map(b => (
                        <div key={b.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 hover:border-emerald-500/30 transition-colors">
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-sm text-zinc-100">{b.guestName}</span>
                                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded font-mono">{b.id}</span>
                            </div>
                            <div className="text-xs text-zinc-500 flex items-center gap-1 mb-2">
                                <Calendar size={12} /> In: {b.checkInDate.split('T')[0]} ({b.days} days)
                            </div>
                            <div className="flex justify-between items-center text-xs border-t border-zinc-800/50 pt-2 mt-2">
                                <span className="text-zinc-400">{b.roomsCount}x {b.roomType}</span>
                                <span className="font-mono text-emerald-400 font-semibold">₹{b.advancePaid}</span>
                            </div>
                        </div>
                    ))}
                    {advanceBookings.filter(b => b.status === 'PENDING').length === 0 && (
                        <div className="text-center text-zinc-600 text-xs py-10">No pending advance bookings.</div>
                    )}
                </div>
            </div>
        </div>

        {/* Hidden Printable Receipt */}
        <div className="hidden">
            <AdvanceBookingReceipt
                ref={printRef}
                booking={{
                    id: 'ADV-PREVIEW',
                    guestName: formData.guestName || "Guest Name",
                    phone: formData.phone || "N/A",
                    address: formData.address || "N/A",
                    idProofType: formData.idProofType,
                    idProofNumber: formData.idProofNumber || "N/A",
                    checkInDate: formData.checkInDate ? `${formData.checkInDate}T${formData.checkInTime}:00.000Z` : new Date().toISOString(),
                    days: formData.days || 1,
                    roomsCount: formData.roomsCount || 1,
                    roomType: formData.roomType,
                    assignedRoomNo: formData.assignedRoomNo,
                    advancePaid: formData.advancePaid || 0,
                    advanceDate: formData.advanceDate ? new Date(formData.advanceDate).toISOString() : new Date().toISOString(),
                    paymentMode: formData.paymentMode,
                    status: 'PENDING'
                }}
            />
        </div>
        </>
    );
}
