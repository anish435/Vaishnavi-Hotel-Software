"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { RoomType } from "@/types";
import { Lock, Save, X, IndianRupee, BedDouble, Users } from "lucide-react";

type ActiveTab = "tariff" | "fares";

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
    SINGLE: "Single Room",
    EXECUTIVE: "Executive Room",
    PREMIUM: "Premium Room",
};

export default function TariffAdminForm() {
    const {
        rooms,
        checkIns,
        extraGuestPrice,
        updateRoomTypeRent,
        updateExtraGuestPrice,
    } = useAppStore();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [pin, setPin] = useState("");
    const [activeTab, setActiveTab] = useState<ActiveTab>("tariff");

    // ── Tariff Change State ──────────────────────────────────────────────────
    const [tariffData, setTariffData] = useState({
        roomId: "",
        guestPay: 0,
        tariff: 0,
        includeTax: false,
        chargeType: "ROOM_RENT",
        company: "",
        creditToBill: false,
        reference: "",
    });

    // ── Room Fares Edit State ────────────────────────────────────────────────
    // Derive current rents from store (use representative room for each type)
    const getBaseRentForType = (type: RoomType) =>
        rooms.find((r) => r.type === type)?.baseRent ?? 0;

    const [fareEdits, setFareEdits] = useState<Record<RoomType, number>>({
        SINGLE: getBaseRentForType("SINGLE"),
        EXECUTIVE: getBaseRentForType("EXECUTIVE"),
        PREMIUM: getBaseRentForType("PREMIUM"),
    });
    const [extraGuestEdit, setExtraGuestEdit] = useState<number>(extraGuestPrice);
    const [faresSaved, setFaresSaved] = useState(false);

    // ── Auth ─────────────────────────────────────────────────────────────────
    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (pin === "1234" || pin === "admin") {
            setIsAuthenticated(true);
        } else {
            alert("Invalid Administrator PIN");
            setPin("");
        }
    };

    // ── Tariff Save ──────────────────────────────────────────────────────────
    const handleSaveTariff = () => {
        if (!tariffData.roomId) return;
        const confirmSave = confirm(
            `Are you sure you want to update the tariff for Room ${tariffData.roomId}?`
        );
        if (!confirmSave) return;

        useAppStore.setState((state) => ({
            rooms: state.rooms.map((r) =>
                r.number === tariffData.roomId
                    ? { ...r, baseRent: tariffData.tariff }
                    : r
            ),
        }));
        alert("Tariff successfully updated.");
    };

    // ── Fares Save ───────────────────────────────────────────────────────────
    const handleSaveFares = () => {
        const confirmSave = confirm(
            "Update base fares for ALL rooms of each type? This also updates new check-in defaults."
        );
        if (!confirmSave) return;

        (Object.keys(fareEdits) as RoomType[]).forEach((type) => {
            updateRoomTypeRent(type, fareEdits[type]);
        });
        updateExtraGuestPrice(extraGuestEdit);
        setFaresSaved(true);
        setTimeout(() => setFaresSaved(false), 2500);
    };

    // ── Only OCCUPIED rooms ──────────────────────────────────────────────────
    const occupiedRooms = rooms.filter((r) => r.status === "OCCUPIED");

    const totalCalculated = tariffData.includeTax
        ? tariffData.tariff * 1.05
        : tariffData.tariff;

    // ── Login Gate ───────────────────────────────────────────────────────────
    if (!isAuthenticated) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <form
                    onSubmit={handleLogin}
                    className="bg-zinc-950 border border-zinc-800 p-8 rounded-xl shadow-2xl flex flex-col items-center gap-4 animate-in zoom-in-95"
                >
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mb-2">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-xl font-bold text-zinc-100">
                        Administrator Access Required
                    </h2>
                    <p className="text-sm text-zinc-500 text-center max-w-sm mb-4">
                        You are attempting to modify core system pricing matrices. Please
                        enter the master PIN.
                    </p>
                    <input
                        type="password"
                        autoFocus
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-center tracking-[1em] font-mono focus:ring-2 focus:ring-red-500 outline-none"
                        placeholder="••••"
                    />
                    <button
                        type="submit"
                        className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-lg mt-2 transition-colors"
                    >
                        UNLOCK TARIFF ENGINE
                    </button>
                    <p className="text-[10px] text-zinc-600 mt-2">
                        Hint: Default local PIN is 1234
                    </p>
                </form>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto mt-10">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Header */}
                <div className="bg-red-500/10 border-b border-red-500/20 px-6 py-4 flex items-center gap-3">
                    <Lock className="text-red-500" size={20} />
                    <h2 className="text-xl font-bold text-red-100 tracking-wider">
                        Tariff Modification Matrix
                    </h2>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-zinc-800 bg-zinc-950">
                    <button
                        onClick={() => setActiveTab("tariff")}
                        className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-colors border-b-2 ${
                            activeTab === "tariff"
                                ? "border-red-500 text-red-400"
                                : "border-transparent text-zinc-500 hover:text-zinc-300"
                        }`}
                    >
                        <IndianRupee size={14} />
                        Tariff Change
                    </button>
                    <button
                        onClick={() => setActiveTab("fares")}
                        className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-colors border-b-2 ${
                            activeTab === "fares"
                                ? "border-amber-500 text-amber-400"
                                : "border-transparent text-zinc-500 hover:text-zinc-300"
                        }`}
                    >
                        <BedDouble size={14} />
                        Edit Room Fares
                    </button>
                </div>

                {/* ── TAB: Tariff Change ──────────────────────────────────────── */}
                {activeTab === "tariff" && (
                    <>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-zinc-500 uppercase block mb-1">
                                        Select Occupied Room
                                    </label>
                                    <select
                                        value={tariffData.roomId}
                                        onChange={(e) =>
                                            setTariffData({ ...tariffData, roomId: e.target.value })
                                        }
                                        className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-4 py-2 font-mono focus:ring-1 focus:ring-red-500"
                                    >
                                        <option value="">-- SELECT ROOM --</option>
                                        {occupiedRooms.length === 0 && (
                                            <option disabled>No rooms currently occupied</option>
                                        )}
                                        {occupiedRooms.map((r) => {
                                            const activeCheckIn = checkIns.find(
                                                (c) => c.roomId === r.id && c.status === "ACTIVE"
                                            );
                                            return (
                                                <option key={r.id} value={r.number}>
                                                    {r.number} - {r.type} (₹
                                                    {activeCheckIn?.rentPerDay ?? r.baseRent}/day)
                                                </option>
                                            );
                                        })}
                                    </select>
                                    {occupiedRooms.length === 0 && (
                                        <p className="text-xs text-amber-500 mt-1">
                                            ⚠ No rooms are currently occupied.
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-zinc-500 uppercase block mb-1">
                                            Guest Pay
                                        </label>
                                        <input
                                            type="number"
                                            value={tariffData.guestPay}
                                            onChange={(e) =>
                                                setTariffData({
                                                    ...tariffData,
                                                    guestPay: parseInt(e.target.value) || 0,
                                                })
                                            }
                                            className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-4 py-2 font-mono focus:ring-1 focus:ring-red-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-zinc-500 uppercase block mb-1">
                                            Base Tariff
                                        </label>
                                        <input
                                            type="number"
                                            value={tariffData.tariff}
                                            onChange={(e) =>
                                                setTariffData({
                                                    ...tariffData,
                                                    tariff: parseInt(e.target.value) || 0,
                                                })
                                            }
                                            className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-4 py-2 font-mono focus:ring-1 focus:ring-red-500 text-amber-500 font-bold shadow-inner"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 bg-zinc-900 p-3 rounded-lg border border-zinc-800">
                                    <input
                                        type="checkbox"
                                        id="incTax"
                                        checked={tariffData.includeTax}
                                        onChange={(e) =>
                                            setTariffData({ ...tariffData, includeTax: e.target.checked })
                                        }
                                        className="w-5 h-5 rounded border-zinc-700 text-red-500 focus:ring-red-500 bg-zinc-950"
                                    />
                                    <label
                                        htmlFor="incTax"
                                        className="text-sm font-bold text-zinc-300 select-none"
                                    >
                                        Include Tax (5% GST Mode)
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-zinc-900/50 border border-red-500/10 p-4 rounded-xl flex flex-col items-center justify-center">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">
                                        Calculated Total
                                    </span>
                                    <span className="text-4xl font-black font-mono text-emerald-400">
                                        ₹{totalCalculated.toFixed(2)}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-zinc-500 uppercase block mb-1">
                                            C. Type
                                        </label>
                                        <select
                                            value={tariffData.chargeType}
                                            onChange={(e) =>
                                                setTariffData({ ...tariffData, chargeType: e.target.value })
                                            }
                                            className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-4 py-2 focus:ring-1 focus:ring-red-500"
                                        >
                                            <option value="ROOM_RENT">ROOM RENT</option>
                                            <option value="EXTRA_BED">EXTRA BED</option>
                                            <option value="LATE_CHECKOUT">LATE CHECKOUT</option>
                                        </select>
                                    </div>
                                    <div className="flex flex-col justify-end pb-2">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={tariffData.creditToBill}
                                                onChange={(e) =>
                                                    setTariffData({
                                                        ...tariffData,
                                                        creditToBill: e.target.checked,
                                                    })
                                                }
                                                className="rounded bg-zinc-900 border-zinc-700 focus:ring-red-500 text-red-500"
                                            />
                                            <span className="text-sm font-semibold text-zinc-400">
                                                Credit to Bill
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-zinc-500 uppercase block mb-1">
                                        Company / Source
                                    </label>
                                    <input
                                        value={tariffData.company}
                                        onChange={(e) =>
                                            setTariffData({ ...tariffData, company: e.target.value })
                                        }
                                        className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-4 py-2 focus:ring-1 focus:ring-red-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-500 uppercase block mb-1">
                                        Reference (Opt)
                                    </label>
                                    <input
                                        value={tariffData.reference}
                                        onChange={(e) =>
                                            setTariffData({ ...tariffData, reference: e.target.value })
                                        }
                                        className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-4 py-2 focus:ring-1 focus:ring-red-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-zinc-900/80 px-6 py-4 flex items-center justify-end gap-4 border-t border-zinc-800">
                            <button className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 transition-colors px-4 py-2 font-semibold text-sm">
                                <X size={16} /> Cancel
                            </button>
                            <button
                                onClick={handleSaveTariff}
                                disabled={!tariffData.roomId}
                                className="flex items-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all px-8 py-2.5 rounded-lg font-bold text-sm"
                            >
                                <Save size={16} /> SAVE TARIFF
                            </button>
                        </div>
                    </>
                )}

                {/* ── TAB: Edit Room Fares ────────────────────────────────────── */}
                {activeTab === "fares" && (
                    <>
                        <div className="p-8 space-y-8">
                            <div>
                                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <BedDouble size={14} className="text-amber-500" />
                                    Base Rent Per Room Type
                                </h3>
                                <div className="space-y-4">
                                    {(["SINGLE", "EXECUTIVE", "PREMIUM"] as RoomType[]).map((type) => (
                                        <div
                                            key={type}
                                            className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4"
                                        >
                                            <div className="flex-1">
                                                <p className="font-bold text-zinc-100">
                                                    {ROOM_TYPE_LABELS[type]}
                                                </p>
                                                <p className="text-xs text-zinc-500 mt-0.5">
                                                    Applies to all {type.toLowerCase()} rooms
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-zinc-500 text-sm font-mono">₹</span>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    value={fareEdits[type]}
                                                    onChange={(e) =>
                                                        setFareEdits((prev) => ({
                                                            ...prev,
                                                            [type]: parseInt(e.target.value) || 0,
                                                        }))
                                                    }
                                                    className="w-32 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 font-mono text-amber-400 font-bold text-right focus:ring-1 focus:ring-amber-500 outline-none"
                                                />
                                                <span className="text-zinc-500 text-xs">/day</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Users size={14} className="text-blue-400" />
                                    Extra Person Charge
                                </h3>
                                <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4">
                                    <div className="flex-1">
                                        <p className="font-bold text-zinc-100">Extra Guest Rate</p>
                                        <p className="text-xs text-zinc-500 mt-0.5">
                                            Per additional guest per day
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-zinc-500 text-sm font-mono">₹</span>
                                        <input
                                            type="number"
                                            min={0}
                                            value={extraGuestEdit}
                                            onChange={(e) =>
                                                setExtraGuestEdit(parseInt(e.target.value) || 0)
                                            }
                                            className="w-32 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 font-mono text-blue-400 font-bold text-right focus:ring-1 focus:ring-blue-500 outline-none"
                                        />
                                        <span className="text-zinc-500 text-xs">/day</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4">
                                <p className="text-xs text-red-400 font-semibold">
                                    ⚠ Warning: Changing base fares will update the base rent for ALL
                                    rooms of each type. Active check-ins already use their locked-in
                                    rent per day and will not be affected.
                                </p>
                            </div>
                        </div>

                        <div className="bg-zinc-900/80 px-6 py-4 flex items-center justify-end gap-4 border-t border-zinc-800">
                            {faresSaved && (
                                <span className="text-sm text-emerald-400 font-semibold animate-in fade-in">
                                    ✓ Fares updated successfully
                                </span>
                            )}
                            <button
                                onClick={handleSaveFares}
                                className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_15px_rgba(217,119,6,0.3)] transition-all px-8 py-2.5 rounded-lg font-bold text-sm"
                            >
                                <Save size={16} /> SAVE FARES
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
