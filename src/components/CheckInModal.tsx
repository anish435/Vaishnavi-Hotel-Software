'use client';

import { useState, useEffect, useRef } from 'react';
import { Room, Guest, GuestType } from '@/types';
import { useAppStore } from '@/lib/store';
import { X, Save, User, Phone, MapPin, Calendar, CreditCard, Flag, Plus, Minus, Lock } from 'lucide-react';
import { cn, generateUUID } from '@/lib/utils';
import { addDays, format, differenceInMinutes } from 'date-fns';
import { EXTRA_GUEST_PRICE } from '@/lib/constants';

interface CheckInModalProps {
    room: Room | null;
    isOpen: boolean;
    onClose: () => void;
}

const GUEST_TYPES: GuestType[] = ['ONLINE', 'RESERVATION', 'HOUSE_GUEST'];
const ID_PROOFS = ['Aadhaar', 'PAN', 'Passport', 'Driving License'];

export default function CheckInModal({ room, isOpen, onClose }: CheckInModalProps) {
    const { guests, checkInRoom } = useAppStore();
    const companyInputRef = useRef<HTMLInputElement>(null);

    const [isFetchingGst, setIsFetchingGst] = useState(false);
    const [gstError, setGstError] = useState('');
    const [autofillMsg, setAutofillMsg] = useState('');
    const [pendingGuest, setPendingGuest] = useState<Guest | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        phone1: '',
        name: '',
        phone2: '',
        guestType: 'ONLINE' as GuestType,
        address: '',
        city: '',
        nationality: 'Indian',
        isForeigner: false,
        idProofType: 'Aadhaar',
        idProofNumber: '',
        gstNumber: '',
        companyName: '',
        passportNumber: '',
        visaNumber: '',
        bookingId: '',

        // Dates & Rent
        checkInDate: '',
        checkOutDate: '',

        rentPerDay: 0,
        numberOfPersons: 1,
        includeTax: false,
        advancePaid: 0,
    });

    // Initialize form when room changes
    useEffect(() => {
        if (isOpen && room) {
            const now = new Date();
            const tomorrow = addDays(now, 1);

            setFormData(prev => ({
                ...prev,
                rentPerDay: room.baseRent,
                numberOfPersons: room.type === 'SINGLE' ? 1 : 2, // Reset default
                checkInDate: format(now, "yyyy-MM-dd'T'HH:mm"),
                checkOutDate: format(tomorrow, "yyyy-MM-dd'T'HH:mm"),
                phone1: '',
                phone2: '',
                name: '',
                companyName: '',
                address: '',
                city: '',
                isForeigner: false,
                nationality: 'Indian',
                passportNumber: '',
                visaNumber: '',
                idProofType: 'Aadhaar',
                idProofNumber: '',
                gstNumber: '',
                bookingId: '',
                guestType: 'ONLINE',
                advancePaid: 0,
            }));
        }
    }, [isOpen, room]);



    // Global KeyListener for F10 (Company Name Add/Edit)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F10') {
                e.preventDefault();
                companyInputRef.current?.focus();
            }
        };
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            return () => window.removeEventListener('keydown', handleKeyDown);
        }
    }, [isOpen]);

    // Unique Companies for Datalist
    const uniqueCompanies = Array.from(new Set(guests.map(g => g.companyName).filter(Boolean))) as string[];

    // Phone Lookup
    const handlePhoneBlur = () => {
        if (!formData.phone1) return;
        const existing = guests.find(g => g.phone1 === formData.phone1);
        if (existing) {
            setPendingGuest(existing);
        }
    };

    const handleIdBlur = () => {
        if (!formData.idProofNumber && !formData.passportNumber) return;
        const lookupQuery = formData.isForeigner ? formData.passportNumber : formData.idProofNumber;
        const existing = guests.find(g => 
            g.isForeigner 
                ? (g.passportNumber === lookupQuery) 
                : (g.idProofNumber === lookupQuery)
        );
        if (existing) {
            setPendingGuest(existing);
        }
    };

    const confirmAutofill = () => {
        if (!pendingGuest) return;
        setFormData(prev => ({
            ...prev,
            name: pendingGuest.name,
            phone1: pendingGuest.phone1 || prev.phone1,
            phone2: pendingGuest.phone2 || '',
            address: pendingGuest.address || '',
            city: pendingGuest.city || '',
            nationality: pendingGuest.nationality,
            isForeigner: pendingGuest.isForeigner,
            idProofType: pendingGuest.idProofType,
            idProofNumber: pendingGuest.idProofNumber || '',
            companyName: pendingGuest.companyName || '',
            passportNumber: pendingGuest.passportNumber || '',
            visaNumber: pendingGuest.visaNumber || '',
        }));
        setAutofillMsg('✓ Guest details successfully autofilled!');
        setTimeout(() => setAutofillMsg(''), 4000);
        setPendingGuest(null);
    };

    const handleFetchGST = async () => {
        if (!formData.gstNumber) return;
        setIsFetchingGst(true);
        setGstError('');

        try {
            const apiKey = 'bf1abccc46c9dac341f9a23db16029d8';
            const url = `https://sheet.gstincheck.co.in/check/${apiKey}/${formData.gstNumber}`;
            
            const response = await fetch(url);
            const result = await response.json();
            
            if (result.flag) {
                // Success
                const tradeName = result.data?.tradeNam || result.data?.lgnm || '';
                
                // Formulate address
                let fullAddr = '';
                let cityName = '';
                if (result.data?.pradr?.addr) {
                    const ad = result.data.pradr.addr;
                    cityName = ad.dst || ad.loc || '';
                    
                    // Combine available parts for physical address 
                    const parts = [ad.bno, ad.bnm, ad.st, ad.loc].filter(Boolean);
                    fullAddr = parts.join(', ');
                }

                setFormData(prev => ({
                    ...prev,
                    companyName: tradeName || prev.companyName,
                    address: fullAddr || prev.address,
                    city: cityName || prev.city
                }));
            } else {
                setGstError(result.message || 'Invalid GST or not found');
            }
        } catch (error) {
            console.error("Error fetching GST details:", error);
            setGstError('Network error while fetching GST');
        } finally {
            setIsFetchingGst(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!room) return;

        // Prepare Guest Object
        const guest: Guest = {
            id: generateUUID(),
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
            passportNumber: formData.passportNumber,
            visaNumber: formData.visaNumber,
        };

        // Prepare CheckIn details
        const checkInDetails = {
            type: formData.guestType,
            bookingId: formData.guestType === 'ONLINE' ? formData.bookingId : undefined,
            checkInDate: formData.checkInDate,
            checkOutDate: formData.checkOutDate,
            rentPerDay: Number(formData.rentPerDay),
            gstPercent: 5, // Fixed
            includeTax: formData.includeTax,
            extraGuests: Math.max(0, formData.numberOfPersons - (room?.type === 'SINGLE' ? 1 : 2)),
            advancePaid: Number(formData.advancePaid),
        };

        checkInRoom(room.id, guest, checkInDetails);

        // Push to local JSON dataset in the background
        fetch('/api/guests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(guest)
        }).catch(err => console.error("Could not sync new guest to mockGuests.json", err));

        onClose();
    };

    const roomCapacity = room?.type === 'SINGLE' ? 1 : 2;
    const computedExtraGuests = Math.max(0, formData.numberOfPersons - roomCapacity);

    // Calculate Total Display
    const calculateTotal = () => {
        const baseRent = Number(formData.rentPerDay);
        const extraCharges = computedExtraGuests * EXTRA_GUEST_PRICE;
        return baseRent + extraCharges; // per day total
    };

    const getCalculatedDays = () => {
        if (!formData.checkInDate || !formData.checkOutDate) return 1;
        const start = new Date(formData.checkInDate);
        const end = new Date(formData.checkOutDate);
        const totalMinutes = differenceInMinutes(end, start);
        let days = Math.floor(totalMinutes / (24 * 60));
        const remainderMinutes = totalMinutes % (24 * 60);
        if (days <= 0) {
            days = 1;
        } else if (remainderMinutes > 60) {
            days += 1;
        }
        return days;
    };

    const stayDays = getCalculatedDays();

    if (!isOpen || !room) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-zinc-900 w-full max-w-4xl rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                            Check In <span className="text-zinc-400">/</span> Room {room.number}
                        </h2>
                        <p className="text-sm text-zinc-500">{room.type} Room</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* LEFT COLUMN: GUEST DETAILS */}
                    <div className="space-y-6">
                        <div className="flex justify-between items-end border-b border-zinc-100 dark:border-zinc-800 pb-2 mb-4">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
                                Guest Identity
                            </h3>
                            {autofillMsg && (
                                <span className="text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded animate-in zoom-in slide-in-from-top-2 duration-300">
                                    {autofillMsg}
                                </span>
                            )}
                        </div>

                        {/* Name & Phone */}
                        <div>
                            <label className="text-xs font-semibold text-zinc-500 mb-1 block">Full Name *</label>
                            <div className="relative">
                                <User className="absolute left-3 top-2.5 text-zinc-400" size={16} />
                                <input
                                    required
                                    type="text"
                                    className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                                    placeholder="Guest Name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-1">
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">Phone 1 *</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-2.5 text-zinc-400" size={16} />
                                    <input
                                        required
                                        type="tel"
                                        className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="Search / Enter..."
                                        value={formData.phone1}
                                        onChange={e => setFormData({ ...formData, phone1: e.target.value })}
                                        onBlur={handlePhoneBlur}
                                    />
                                </div>
                            </div>
                            <div className="col-span-1">
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">Phone 2 (Opt)</label>
                                <input
                                    type="tel"
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.phone2}
                                    onChange={e => setFormData({ ...formData, phone2: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Stay Type & Company */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">Guest Type</label>
                                <select
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.guestType}
                                    onChange={e => setFormData({ ...formData, guestType: e.target.value as GuestType })}
                                >
                                    {GUEST_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 mb-1 flex items-center justify-between">
                                    <span>Company Name</span>
                                    <span className="text-[10px] bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-500">F10</span>
                                </label>
                                <input
                                    ref={companyInputRef}
                                    type="text"
                                    list="company-list"
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Search or add..."
                                    value={formData.companyName}
                                    onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                                />
                                <datalist id="company-list">
                                    {uniqueCompanies.map(c => <option key={c} value={c} />)}
                                </datalist>
                            </div>
                        </div>

                        {formData.guestType === 'ONLINE' && (
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">Online Booking ID *</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                                    placeholder="e.g. MMT-123456"
                                    value={formData.bookingId}
                                    onChange={e => setFormData({ ...formData, bookingId: e.target.value })}
                                />
                            </div>
                        )}

                        {/* Address */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">Address</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">City</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.city}
                                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">Nationality</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.nationality}
                                    onChange={e => setFormData({ ...formData, nationality: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Toggle Nationality / Citizenship */}
                        <div className="flex bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-lg">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, isForeigner: false, nationality: 'Indian' })}
                                className={cn("flex-1 text-sm py-1.5 rounded-md font-medium transition-colors", !formData.isForeigner ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-zinc-100" : "text-zinc-500")}
                            >
                                Indian National
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, isForeigner: true, nationality: '' })}
                                className={cn("flex-1 text-sm py-1.5 rounded-md font-medium transition-colors", formData.isForeigner ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-zinc-100" : "text-zinc-500")}
                            >
                                Foreign National
                            </button>
                        </div>

                        {/* ID Proof */}
                        {!formData.isForeigner ? (
                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-1">
                                    <label className="text-xs font-semibold text-zinc-500 mb-1 block">ID Type</label>
                                    <select
                                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                        value={formData.idProofType}
                                        onChange={e => setFormData({ ...formData, idProofType: e.target.value })}
                                    >
                                        {ID_PROOFS.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <label className="text-xs font-semibold text-zinc-500 mb-1 block">ID Number</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                                        value={formData.idProofNumber}
                                        onChange={e => setFormData({ ...formData, idProofNumber: e.target.value })}
                                        onBlur={handleIdBlur}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-zinc-500 mb-1 block">Passport Numb.</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                                        value={formData.passportNumber}
                                        onChange={e => setFormData({ ...formData, passportNumber: e.target.value })}
                                        onBlur={handleIdBlur}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-zinc-500 mb-1 block">Visa Numb.</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                                        value={formData.visaNumber}
                                        onChange={e => setFormData({ ...formData, visaNumber: e.target.value })}
                                    />
                                </div>
                            </div>
                        )}

                        {/* GST */}
                        <div>
                            <label className="text-xs font-semibold text-zinc-500 mb-1 flex items-center justify-between">
                                <span>GST Number (Optional)</span>
                                {isFetchingGst && <span className="text-blue-500 text-[10px]">Fetching...</span>}
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                                    placeholder="22AAAAA0000A1Z5"
                                    value={formData.gstNumber}
                                    onChange={e => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                                />
                                <button
                                    type="button"
                                    disabled={!formData.gstNumber || isFetchingGst}
                                    onClick={handleFetchGST}
                                    className="px-3 py-2 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-bold rounded-lg text-xs hover:bg-blue-200 dark:hover:bg-blue-900/50 disabled:opacity-50 transition-colors"
                                >
                                    Fetch
                                </button>
                            </div>
                            {gstError && <p className="text-red-500 text-[10px] mt-1">{gstError}</p>}
                        </div>
                    </div>

                    {/* RIGHT COLUMN: STAY & BILLING */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 pb-2 mb-4">
                            Stay & Billing
                        </h3>

                        <div className="bg-zinc-50 dark:bg-zinc-950/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-zinc-500 mb-1 block">Check-In Time</label>
                                    <input
                                        type="datetime-local"
                                        disabled
                                        className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-sm text-zinc-500 cursor-not-allowed"
                                        value={formData.checkInDate}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-zinc-500 mb-1 flex justify-between">
                                        <span>Check-Out Time</span>
                                        <span className="text-blue-600 font-bold bg-blue-50 dark:bg-blue-900/20 px-1.5 rounded">{stayDays} {stayDays === 1 ? 'Day' : 'Days'}</span>
                                    </label>
                                    <input
                                        type="datetime-local"
                                        required
                                        className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                        value={formData.checkOutDate}
                                        onChange={e => setFormData({ ...formData, checkOutDate: e.target.value })}
                                        min={formData.checkInDate}
                                    />
                                </div>
                            </div>

                            {/* Number of Persons Control */}
                            <div>
                                <label className="text-xs font-semibold text-zinc-500 mb-1 flex justify-between">
                                    <span>Number of Persons</span>
                                    {computedExtraGuests > 0 && (
                                        <span className="text-blue-600 font-bold">{computedExtraGuests} Extra Guest(s)</span>
                                    )}
                                </label>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, numberOfPersons: Math.max(1, formData.numberOfPersons - 1) })}
                                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <div className="flex-1 text-center font-bold text-lg bg-white dark:bg-zinc-900 py-1.5 rounded border border-zinc-200 dark:border-zinc-800">
                                        {formData.numberOfPersons}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, numberOfPersons: formData.numberOfPersons + 1 })}
                                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                                <label className="text-xs font-semibold text-zinc-500 mb-1 block">Base Rent Per Day (₹)</label>
                                <div className="flex gap-4 items-center">
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        className="flex-1 px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-lg font-bold"
                                        value={formData.rentPerDay}
                                        onChange={e => setFormData({ ...formData, rentPerDay: Number(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="includeTax"
                                    className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                                    checked={formData.includeTax}
                                    onChange={e => setFormData({ ...formData, includeTax: e.target.checked })}
                                />
                                <label htmlFor="includeTax" className="text-sm text-zinc-700 dark:text-zinc-300 select-none cursor-pointer">Include Tax (GST 5%)</label>
                            </div>
                        </div>

                        {/* Price Preview */}
                        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-sm text-blue-600/70 dark:text-blue-400/70">Estimated Stay Total ({stayDays} Days)</span>
                            </div>
                            <div className="text-3xl font-bold text-blue-700 dark:text-blue-400">
                                ₹{(calculateTotal() * stayDays).toLocaleString()}
                                <span className="text-sm font-normal text-blue-500/70 ml-1">
                                    {formData.includeTax ? '(Inc. Tax)' : '+ 5% Tax'}
                                </span>
                            </div>
                            {computedExtraGuests > 0 && (
                                <div className="text-xs text-blue-500 mt-1">
                                    Includes ₹{computedExtraGuests * EXTRA_GUEST_PRICE} for {computedExtraGuests} extra guest(s)
                                </div>
                            )}
                        </div>

                        {/* Advance Payment Control */}
                        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                            <label className="text-xs font-semibold text-zinc-500 mb-1 block">Advance Payment Received (₹)</label>
                            <input
                                type="number"
                                min="0"
                                className="w-full px-3 py-2 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-lg font-bold text-green-700 dark:text-green-500"
                                value={formData.advancePaid || ''}
                                onChange={e => setFormData({ ...formData, advancePaid: Number(e.target.value) })}
                                placeholder="0"
                            />
                        </div>

                    </div>

                    {/* Footer Actions */}
                    <div className="col-span-1 lg:col-span-2 flex justify-end gap-3 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-8 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-2"
                        >
                            <Save size={18} />
                            Check In
                        </button>
                    </div>
                </form>

                {/* Autofill Confirmation Popup Overlay */}
                {pendingGuest && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl animate-in fade-in zoom-in-95 duration-200 p-4">
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl rounded-xl p-6 text-center max-w-sm w-full mx-auto">
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">Previous Guest Found</h3>
                            <p className="text-sm text-zinc-500 mb-6">
                                Would you like to autofill the details for <strong className="text-blue-500">{pendingGuest.name}</strong>?
                            </p>
                            <div className="flex gap-3 justify-center">
                                <button
                                    onClick={() => setPendingGuest(null)}
                                    className="px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700"
                                >
                                    No, thanks
                                </button>
                                <button
                                    onClick={confirmAutofill}
                                    className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20"
                                >
                                    Yes, Autofill
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
