"use client";

import { useState, useEffect, useRef } from "react";
import { usePersistentForm } from "@/hooks/usePersistentForm";
import { Room, Guest, GuestType } from "@/types";
import { useAppStore } from "@/lib/store";
import { X, Search, Save, ArrowUp, ArrowDown, RotateCcw } from "lucide-react";
import { generateUUID, cn } from "@/lib/utils";
import { addDays, format, differenceInMinutes, parseISO } from "date-fns";
import CityDropdown from "./CityDropdown";

interface CheckInModalProps {
    room: Room | null;
    isOpen: boolean;
    onClose: () => void;
}

const GUEST_TYPES: GuestType[] = ['W/I', 'ONLINE', 'RESERVATION', 'HOUSE GUEST'];
const ID_PROOFS = ['Aadhaar', 'PAN', 'Passport', 'Driving License'];
const PLANS = ['EP', 'CP', 'MAP', 'AP'];

export default function CheckInModal({ room, isOpen, onClose }: CheckInModalProps) {
    const { guests, checkInRoom } = useAppStore();
    const companyInputRef = useRef<HTMLInputElement>(null);
    const draftStorageKey = room ? `checkInDraft:${room.id}` : "checkInDraft:unassigned";

    const [autofillMsg, setAutofillMsg] = useState("");
    const [pendingGuest, setPendingGuest] = useState<Guest | null>(null);

    const [currentTime, setCurrentTime] = useState(() => new Date());

    // Form State
    const [formData, setFormData, clearDraft] = usePersistentForm(draftStorageKey, {
        name: "",
        address: "",
        guestType: "W/I" as GuestType,
        city: "",
        phone1: "",
        phone2: "",
        nationality: "INDIAN",
        daysStayed: 1,
        numberOfPersons: 1,
        plan: "EP",
        child: 0,
        idProofType: "Aadhaar",
        idProofNumber: "",

        checkOutDate: "",
        checkOutTime: "12:00",
        purpose: "",
        companyName: "",
        remarks: "",
        isForeigner: false,
        roomType: "",
        roomId: "",
        guestCharges: 0,
        rentPerDay: 0,
        includeTax: false,

        gstNumber: "",
        bookingId: "",
    });

    useEffect(() => {
        if (isOpen && room) {
            const now = new Date();
            setFormData(prev => ({
                ...prev,
                roomType: room.type,
                roomId: room.number,
                rentPerDay: room.baseRent,
                checkOutDate: prev.checkOutDate || format(addDays(now, 1), "yyyy-MM-dd"),
                numberOfPersons: prev.numberOfPersons > 1 ? prev.numberOfPersons : (room.type === 'SINGLE' ? 1 : 2)
            }));
        }
    }, [isOpen, room, setFormData]);

    useEffect(() => {
        if (!isOpen) return;
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, [isOpen]);

    const handleClearAll = () => {
        if (!room) return;
        const now = new Date();
        const tomorrow = addDays(now, 1);

        clearDraft();
        setTimeout(() => {
            setFormData({
                name: "",
                address: "",
                guestType: "W/I",
                city: "",
                phone1: "",
                phone2: "",
                nationality: "INDIAN",
                daysStayed: 1,
                numberOfPersons: room.type === 'SINGLE' ? 1 : 2,
                plan: "EP",
                child: 0,
                idProofType: "Aadhaar",
                idProofNumber: "",

                checkOutDate: format(tomorrow, "yyyy-MM-dd"),
                checkOutTime: "12:00",
                purpose: "",
                companyName: "",
                remarks: "",
                isForeigner: false,
                roomType: room.type,
                roomId: room.number,
                guestCharges: 0,
                rentPerDay: room.baseRent,
                includeTax: false,

                gstNumber: "",
                bookingId: "",
            });
        }, 0);
        setPendingGuest(null);
    };

    const adjustTime = (minutes: number) => {
        const [h, m] = formData.checkOutTime.split(':').map(Number);
        let date = new Date().setHours(h, m, 0, 0);
        date += minutes * 60000;
        const updated = new Date(date);
        const hh = String(updated.getHours()).padStart(2, '0');
        const mm = String(updated.getMinutes()).padStart(2, '0');
        setFormData(p => ({ ...p, checkOutTime: `${hh}:${mm}` }));
    };

    useEffect(() => {
        if (!formData.checkOutDate) return;
        try {
            const current = new Date();
            const outDate = parseISO(`${formData.checkOutDate}T${formData.checkOutTime}`);
            const spanMin = differenceInMinutes(outDate, current);
            let days = Math.ceil(spanMin / (24 * 60));
            if (days < 1) days = 1;
            setFormData(p => ({ ...p, daysStayed: days }));
        } catch {}
    }, [formData.checkOutDate, formData.checkOutTime, setFormData]);

    const handlePhoneBlur = () => {
        if (!formData.phone1) return;
        const existing = guests.find(g => g.phone1 === formData.phone1);
        if (existing) setPendingGuest(existing);
    };

    const confirmAutofill = () => {
        if (!pendingGuest) return;
        setFormData(prev => ({
            ...prev,
            name: pendingGuest.name,
            phone1: pendingGuest.phone1 || prev.phone1,
            phone2: pendingGuest.phone2 || "",
            address: pendingGuest.address || "",
            city: pendingGuest.city || "",
            nationality: pendingGuest.nationality,
            isForeigner: pendingGuest.isForeigner,
            idProofType: pendingGuest.idProofType,
            idProofNumber: pendingGuest.idProofNumber || "",
            companyName: pendingGuest.companyName || "",
        }));
        setAutofillMsg("Autofilled!");
        setTimeout(() => setAutofillMsg(""), 3000);
        setPendingGuest(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!room) return;

        const guestAuth = guests.find(g => g.phone1 === formData.phone1 && g.name.toLowerCase() === formData.name.toLowerCase());
        const guestId = guestAuth?.id || generateUUID();

        const finalGuest: Guest = {
            id: guestId,
            name: formData.name,
            phone1: formData.phone1,
            phone2: formData.phone2,
            address: formData.address,
            city: formData.city,
            nationality: formData.nationality,
            isForeigner: formData.isForeigner,
            idProofType: formData.idProofType,
            idProofNumber: formData.idProofNumber,
            companyName: formData.companyName,
        };

        const now = new Date();
        const startISO = now.toISOString();
        const endISO = new Date(`${formData.checkOutDate}T${formData.checkOutTime}:00`).toISOString();

        checkInRoom(room.id, finalGuest, {
            type: formData.guestType as GuestType,
            bookingId: formData.bookingId,
            checkInDate: startISO,
            checkOutDate: endISO,
            rentPerDay: formData.rentPerDay,
            gstPercent: formData.includeTax ? 12 : 0,
            includeTax: formData.includeTax,
            extraGuests: Math.max(0, formData.numberOfPersons - (room.type === 'SINGLE' ? 1 : 2)),
            advancePaid: 0
        });

        clearDraft();
        onClose();
    };

    if (!isOpen) return null;

    const inputClass = "w-full bg-zinc-900/50 border border-zinc-700/50 rounded-lg px-3 py-2.5 text-sm transition-all focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-zinc-900 outline-none placeholder:text-zinc-600";
    const labelClass = "text-[11px] font-bold text-zinc-400 block mb-1.5 uppercase tracking-wider";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl shadow-2xl flex flex-col max-w-6xl w-full max-h-[90vh] text-zinc-100 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-8 py-5 border-b border-zinc-800/80 bg-zinc-900/40">
                    <h2 className="text-xl font-bold tracking-tight text-white">Check-In Registration</h2>
                    <div className="flex items-center gap-4">
                        {autofillMsg && <span className="text-green-400 font-bold text-sm bg-green-500/10 px-3 py-1 rounded-lg border border-green-500/20">{autofillMsg}</span>}
                        {pendingGuest && (
                            <button onClick={confirmAutofill} className="bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30 px-3 py-1.5 text-sm rounded-lg font-semibold transition-colors">
                                Use existing: {pendingGuest.name}
                            </button>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-white"><X size={20} /></button>
                    </div>
                </div>

                {/* Body Elements */}
                <form id="checkInForm" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 flex flex-col gap-8 custom-scrollbar">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {/* LEFT COLUMN - GUEST DETAILS */}
                        <div className="space-y-5">
                            <h3 className="font-semibold text-white/90 text-sm border-b border-zinc-800 pb-3 flex items-center gap-2">
                                <span className="w-1.5 h-4 bg-blue-500 rounded-full"></span>
                                GUEST DETAILS
                            </h3>
                            
                            <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
                                <div>
                                    <label className={labelClass}>Name</label>
                                    <input required className={inputClass} placeholder="Full Name" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} />
                                </div>
                                <button type="button" className="bg-zinc-800 hover:bg-zinc-700 h-[42px] px-4 rounded-lg flex items-center justify-center text-zinc-400 transition-colors border border-zinc-700/50"><Search size={16} /></button>
                            </div>

                            <div>
                                <label className={labelClass}>Address</label>
                                <textarea rows={2} className={cn(inputClass, "resize-none")} placeholder="Complete Residential Address" value={formData.address} onChange={e=>setFormData({...formData, address: e.target.value})} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Type</label>
                                    <select className={inputClass} value={formData.guestType} onChange={e=>setFormData({...formData, guestType: e.target.value as GuestType})}>
                                        {GUEST_TYPES.map(t => <option key={t} value={t} className="bg-zinc-900">{t}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>City</label>
                                    <CityDropdown 
                                        value={formData.city} 
                                        onChange={(city) => setFormData({...formData, city})} 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Phone No</label>
                                    <input required className={inputClass} placeholder="+91" value={formData.phone1} onBlur={handlePhoneBlur} onChange={e=>setFormData({...formData, phone1: e.target.value})} />
                                </div>
                                <div>
                                    <label className={labelClass}>Phone 2 No</label>
                                    <input className={inputClass} placeholder="Optional" value={formData.phone2} onChange={e=>setFormData({...formData, phone2: e.target.value})} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Nationality</label>
                                    <input className={inputClass} value={formData.nationality} onChange={e=>setFormData({...formData, nationality: e.target.value})} />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>No. Days</label>
                                        <input type="number" min={1} className={inputClass} value={formData.daysStayed || ''} onChange={e=>{
                                            const val = parseInt(e.target.value);
                                            const days = isNaN(val) ? 1 : val;
                                            setFormData({...formData, daysStayed: isNaN(val) ? 0 : val});
                                            const d = new Date();
                                            d.setDate(d.getDate() + days);
                                            setFormData(p => ({...p, checkOutDate: format(d, "yyyy-MM-dd")}));
                                        }} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Persons</label>
                                        <input type="number" min={1} className={inputClass} value={formData.numberOfPersons || ''} onChange={e=>{
                                            const val = parseInt(e.target.value);
                                            setFormData({...formData, numberOfPersons: isNaN(val) ? 0 : val});
                                        }} />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className={labelClass}>Plan</label>
                                    <select className={inputClass} value={formData.plan} onChange={e=>setFormData({...formData, plan: e.target.value})}>
                                        {PLANS.map(p => <option key={p} value={p} className="bg-zinc-900">{p}</option>)}
                                    </select>
                                </div>
                                <div className="col-span-2 grid grid-cols-[auto_1fr] gap-3 items-end">
                                    <div className="w-28">
                                        <label className={labelClass}>ID Proof</label>
                                        <select className={inputClass} value={formData.idProofType} onChange={e=>setFormData({...formData, idProofType: e.target.value})}>
                                            {ID_PROOFS.map(p => <option key={p} value={p} className="bg-zinc-900">{p}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className={labelClass}>Proof Number</label>
                                        <input placeholder="Enter ID Number" className={inputClass} value={formData.idProofNumber} onChange={e=>setFormData({...formData, idProofNumber: e.target.value})} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN - STAY DETAILS */}
                        <div className="space-y-5">
                            <h3 className="font-semibold text-white/90 text-sm border-b border-zinc-800 pb-3 flex items-center gap-2">
                                <span className="w-1.5 h-4 bg-purple-500 rounded-full"></span>
                                STAY DETAILS
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-zinc-900/50 border border-zinc-700/50 rounded-xl p-3">
                                    <label className="text-[10px] font-bold text-blue-400 block mb-1">CHECK-IN DATE</label>
                                    <div className="text-base font-medium">{format(currentTime, "dd-MMM-yy")}</div>
                                </div>
                                <div className="bg-zinc-900/50 border border-zinc-700/50 rounded-xl p-3">
                                    <label className="text-[10px] font-bold text-blue-400 block mb-1">CHECK-IN TIME</label>
                                    <div className="text-base font-medium">{format(currentTime, "HH:mm:ss")}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>CHECK-OUT DATE</label>
                                    <input type="date" className={inputClass} value={formData.checkOutDate} onChange={e=>setFormData({...formData, checkOutDate: e.target.value})} />
                                </div>
                                <div>
                                    <label className={labelClass}>CHECK-OUT TIME</label>
                                    <div className="flex">
                                        <input type="time" className="w-full bg-zinc-900/50 border border-zinc-700/50 rounded-l-lg px-3 py-2.5 text-sm transition-all focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-zinc-900 outline-none" value={formData.checkOutTime} onChange={e=>setFormData({...formData, checkOutTime: e.target.value})} />
                                        <div className="flex flex-col border border-l-0 border-zinc-700/50 rounded-r-lg bg-zinc-800/50 overflow-hidden">
                                            <button type="button" onClick={()=>adjustTime(30)} className="flex-1 px-2 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 transition-colors"><ArrowUp size={12}/></button>
                                            <button type="button" onClick={()=>adjustTime(-30)} className="flex-1 px-2 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 border-t border-zinc-700/50 transition-colors"><ArrowDown size={12}/></button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Purpose of Visit</label>
                                <input className={inputClass} placeholder="Business, Leisure, etc." value={formData.purpose} onChange={e=>setFormData({...formData, purpose: e.target.value})} />
                            </div>

                            <div className="grid grid-cols-[1fr_auto] gap-4 items-end">
                                <div>
                                    <label className={labelClass}>Company</label>
                                    <input ref={companyInputRef} className={inputClass} placeholder="Search Company..." value={formData.companyName} onChange={e=>setFormData({...formData, companyName: e.target.value})} />
                                </div>
                                <div className="flex items-center gap-2 mb-2.5 bg-zinc-900/50 border border-zinc-700/50 px-3 py-2 rounded-lg">
                                    <input type="checkbox" id="foreigner" className="rounded bg-zinc-950 border border-zinc-700 w-4 h-4 accent-blue-500" checked={formData.isForeigner} onChange={e=>setFormData({...formData, isForeigner: e.target.checked})} />
                                    <label htmlFor="foreigner" className="text-xs font-semibold text-zinc-300 select-none cursor-pointer">Foreigner</label>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Remarks</label>
                                <input className={inputClass} placeholder="Any special requests or notes" value={formData.remarks} onChange={e=>setFormData({...formData, remarks: e.target.value})} />
                            </div>

                            <div className="grid grid-cols-[auto_1fr_auto] gap-4 bg-zinc-900/30 p-4 rounded-xl border border-zinc-800/80">
                                <div>
                                    <label className={labelClass}>Room Type</label>
                                    <div className="px-3 py-2 text-sm text-zinc-400 font-medium">{formData.roomType}</div>
                                </div>
                                <div>
                                    <label className={labelClass}>Room No</label>
                                    <div className="px-3 py-2 text-lg font-mono text-blue-400 font-bold">{formData.roomId}</div>
                                </div>
                                <div>
                                    <label className={labelClass}>Rent/Day (₹)</label>
                                    <div className="flex items-center gap-3">
                                        <input type="number" className={cn(inputClass, "w-[120px] font-mono text-lg font-bold text-white")} value={formData.rentPerDay} onChange={e=>{
                                            const val = parseInt(e.target.value);
                                            setFormData({...formData, rentPerDay: isNaN(val) ? 0 : val});
                                        }} />
                                        <label className="flex items-center gap-2 cursor-pointer bg-zinc-800/50 px-2.5 py-1.5 rounded-lg border border-zinc-700/50">
                                            <input type="checkbox" checked={formData.includeTax} onChange={e=>setFormData({...formData, includeTax: e.target.checked})} className="w-3.5 h-3.5 accent-blue-500" />
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase">Inc. Tax</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BOTTOM SECTION - GST */}
                    <div className="border border-zinc-800/80 bg-zinc-900/30 p-5 rounded-xl">
                        <h3 className="font-semibold text-white/90 text-sm mb-4 flex items-center gap-2">
                            <span className="w-1.5 h-4 bg-emerald-500 rounded-full"></span>
                            BILLING & GST DETAILS
                        </h3>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className={labelClass}>Guest GST No.</label>
                                <input className={cn(inputClass, "font-mono uppercase")} placeholder="Enter GSTIN" value={formData.gstNumber} onChange={e=>setFormData({...formData, gstNumber: e.target.value})} />
                            </div>
                            <div>
                                <label className={labelClass}>Online ID No.</label>
                                <input className={cn(inputClass, "font-mono uppercase")} placeholder="Booking Reference" value={formData.bookingId} onChange={e=>setFormData({...formData, bookingId: e.target.value})} />
                            </div>
                        </div>
                    </div>
                </form>

                {/* BOTTOM ACTION BAR */}
                <div className="flex items-center justify-between px-8 py-5 border-t border-zinc-800/80 bg-zinc-900/40">
                    <div>
                        <button type="button" onClick={handleClearAll} className="flex items-center gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 px-4 py-2 rounded-lg text-sm font-bold transition-all border border-transparent hover:border-red-500/20">
                            <RotateCcw size={16} /> Clear All
                        </button>
                    </div>
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={onClose} className="hover:bg-zinc-800 text-zinc-300 px-6 py-2.5 rounded-lg text-sm font-bold transition-colors border border-zinc-700/50">
                            Cancel
                        </button>
                        <button type="submit" form="checkInForm" className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-2.5 rounded-lg shadow-[0_0_15px_-3px_rgba(37,99,235,0.4)] text-sm font-bold flex items-center gap-2 transition-all">
                            <Save size={18} /> Complete Check-In
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
