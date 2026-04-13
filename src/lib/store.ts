import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Room, Guest, CheckIn, Bill, RoomStatus, CheckoutRecord } from '@/types';
import { INITIAL_ROOMS } from './constants';
import { addHours, parseISO, differenceInMinutes } from 'date-fns';
import { db } from './firebase';
import mockGuestsData from './mockGuests.json';
import mockCheckoutsData from './mockCheckouts.json';
import { collection, addDoc, doc, updateDoc, setDoc } from 'firebase/firestore';
import { generateUUID } from './utils';

interface AppState {
    theme: 'light' | 'dark';
    rooms: Room[];
    guests: Guest[];
    checkIns: CheckIn[];
    bills: Bill[];
    checkouts: CheckoutRecord[];
    snoozedReminders: Record<string, number>;

    extendCheckOut: (checkInId: string, extensionHours: number) => void;
    snoozeReminder: (checkInId: string, untilTime: number) => void;

    toggleTheme: () => void;
    checkInRoom: (roomId: string, guest: Guest, checkInDetails: Omit<CheckIn, 'id' | 'roomId' | 'guestId' | 'status'>) => void;
    updateRoomStatus: (roomId: string, status: RoomStatus) => void;
    checkOutRoom: (room: Room, customCheckOutTime?: string, paymentPayload?: Partial<CheckoutRecord>) => void;
    resetStore: () => void;
    seedMockGuests: (guests: Guest[]) => void;
    seedMockCheckouts: () => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            theme: 'dark',
            rooms: INITIAL_ROOMS,
            guests: mockGuestsData as Guest[],
            checkIns: [],
            bills: [],
            checkouts: [],
            snoozedReminders: {},

            extendCheckOut: async (checkInId, extensionHours) => {
                set((state) => {
                    const checkIns = state.checkIns.map(c => {
                        if (c.id === checkInId) {
                            const newCheckoutDate = addHours(parseISO(c.checkOutDate), extensionHours);
                            return { ...c, checkOutDate: newCheckoutDate.toISOString() };
                        }
                        return c;
                    });
                    return { checkIns };
                });
                
                // Keep Firebase in sync (optional but good practice)
                const state = get();
                const updatedCheckIn = state.checkIns.find(c => c.id === checkInId);
                if (updatedCheckIn) {
                    try {
                        const checkInRef = doc(db, 'checkins', checkInId);
                        await updateDoc(checkInRef, { checkOutDate: updatedCheckIn.checkOutDate });
                    } catch (error) {
                        console.error("Failed to extend checkout in Firebase:", error);
                    }
                }
            },

            snoozeReminder: (checkInId, untilTime) => {
                set((state) => ({
                    snoozedReminders: {
                        ...state.snoozedReminders,
                        [checkInId]: untilTime
                    }
                }));
            },

            toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

            updateRoomStatus: async (roomId, status) => {
                // 1. Optimistic UI Update
                set((state) => ({
                    rooms: state.rooms.map((r) => r.id === roomId ? { ...r, status } : r)
                }));

                // 2. Firebase Update
                try {
                    // We use setDoc with merge to ensure the document exists (using roomId as docId for simplicity)
                    // or just add to a 'rooms' collection if we were syncing purely from DB.
                    // For this phase, we just log "events" or maintain a separate collection if strictly needed.
                    // But per requirement "Update room status in Firestore", let's assume a 'rooms' collection.
                    const roomRef = doc(db, 'rooms', roomId);
                    await setDoc(roomRef, { status, updatedAt: new Date().toISOString() }, { merge: true });
                } catch (error) {
                    console.error("Failed to update status in Firebase:", error);
                }
            },

            resetStore: () => set({ rooms: INITIAL_ROOMS, guests: [], checkIns: [], bills: [], checkouts: [] }),

            checkInRoom: async (roomId, guest, checkInDetails) => {
                // 1. Prepare Data
                const checkInId = generateUUID();
                const newCheckIn: CheckIn = {
                    id: checkInId,
                    roomId,
                    guestId: guest.id,
                    status: 'ACTIVE',
                    ...checkInDetails,
                };

                const newBill: Bill = {
                    id: generateUUID(),
                    checkInId,
                    items: [],
                    totalAmount: 0,
                    status: 'OPEN',
                };

                // 2. Local State Update
                set((state) => {
                    const existingGuestIndex = state.guests.findIndex(g => g.phone1 === guest.phone1);
                    let updatedGuests = [...state.guests];
                    if (existingGuestIndex >= 0) {
                        updatedGuests[existingGuestIndex] = { ...guest, id: state.guests[existingGuestIndex].id };
                    } else {
                        updatedGuests.push(guest);
                    }

                    const updatedRooms = state.rooms.map((r) => r.id === roomId ? { ...r, status: 'OCCUPIED' as RoomStatus } : r);

                    return {
                        guests: updatedGuests,
                        checkIns: [...state.checkIns, newCheckIn],
                        bills: [...state.bills, newBill],
                        rooms: updatedRooms,
                    };
                });

                // 3. Firebase Writes
                try {
                    // Save Guest
                    await setDoc(doc(db, 'guests', guest.id), guest);

                    // Save CheckIn
                    await setDoc(doc(db, 'checkins', newCheckIn.id), newCheckIn);

                    // Update Room
                    await setDoc(doc(db, 'rooms', roomId), { status: 'OCCUPIED', currentCheckIn: newCheckIn.id }, { merge: true });

                } catch (error) {
                    console.error("Failed to sync check-in to Firebase:", error);
                }
            },

            checkOutRoom: async (room, customCheckOutTime, paymentPayload) => {
                const state = get();
                // Find Active Checkin
                const checkIn = state.checkIns.find(c => c.roomId === room.id && c.status === 'ACTIVE');
                if (!checkIn) return;

                const guest = state.guests.find(g => g.id === checkIn.guestId);

                // Calculate Duration & Cost using Minutes and 1-hour grace period
                const startDate = parseISO(checkIn.checkInDate);
                const endDate = customCheckOutTime ? parseISO(customCheckOutTime) : new Date();
                
                // fallback to exactly now if invalid
                const safeEndDate = isNaN(endDate.getTime()) ? new Date() : endDate;

                const totalMinutes = differenceInMinutes(safeEndDate, startDate);
                let days = Math.floor(totalMinutes / (24 * 60));
                const remainderMinutes = totalMinutes % (24 * 60);

                if (days <= 0) {
                    days = 1; // Minimum 1 day charge
                } else if (remainderMinutes > 60) {
                    // Exceeded 1 hour grace period
                    days += 1;
                }

                const baseTotal = checkIn.rentPerDay * days;
                const extraGuestTotal = (checkIn.extraGuests * 500) * days;

                const subTotal = baseTotal + extraGuestTotal;
                const tax = checkIn.includeTax ? 0 : (subTotal * 0.05);
                const totalAmount = subTotal + tax;

                // Create Checkout Record
                const checkoutRecord: CheckoutRecord = {
                    id: generateUUID(),
                    roomNumber: room.number,
                    guestName: guest?.name || 'Unknown',
                    guestStateCity: paymentPayload?.guestStateCity || guest?.city || guest?.address || 'N/A',
                    companyGst: paymentPayload?.companyGst || (checkIn.gstPercent > 0 ? 'GST_APPLIED' : 'N/A'),
                    companyName: guest?.companyName || 'Individual',
                    checkInTime: checkIn.checkInDate,
                    checkOutTime: safeEndDate.toISOString(),
                    daysStayed: days,
                    rentPerDay: checkIn.rentPerDay,
                    extraBedCharges: extraGuestTotal,
                    totalRent: baseTotal,
                    gstAmount: tax,
                    grandTotal: Math.round(totalAmount),
                    advance: paymentPayload?.advance || 0,
                    balance: paymentPayload?.balance || 0,
                    cash: paymentPayload?.cash || 0,
                    refund: paymentPayload?.refund || 0,
                    neft: paymentPayload?.neft || 0,
                    creditCard: paymentPayload?.creditCard || 0,
                    btc: paymentPayload?.btc || 0,
                    paymentMode: paymentPayload?.paymentMode || 'Cash',
                    notes: '',
                };

                // Local Update
                set((state) => {
                    const updatedCheckIns = state.checkIns.map(c => c.id === checkIn.id ? { ...c, status: 'CLOSED' as const } : c);
                    const updatedBills = state.bills.map(b => b.checkInId === checkIn.id ? { ...b, status: 'PAID' as const, totalAmount } : b);
                    const updatedRooms = state.rooms.map(r => r.id === room.id ? { ...r, status: 'AVAILABLE' as RoomStatus } : r);
                    return {
                        rooms: updatedRooms,
                        checkIns: updatedCheckIns,
                        bills: updatedBills,
                        checkouts: [...state.checkouts, checkoutRecord]
                    };
                });

                // Firebase Writes
                try {
                    // 1. Add to 'checkouts' collection
                    await addDoc(collection(db, 'checkouts'), checkoutRecord);

                    // 2. Update status of CheckIn doc
                    await updateDoc(doc(db, 'checkins', checkIn.id), { status: 'CLOSED', checkOutTime: safeEndDate.toISOString() });

                    // 3. Update Room Status
                    await updateDoc(doc(db, 'rooms', room.id), { status: 'AVAILABLE', currentCheckIn: null });

                } catch (error) {
                    console.error("Failed to sync checkout to Firebase:", error);
                }
            },

            seedMockGuests: (newGuests) => {
                set((state) => ({
                    guests: [...state.guests, ...newGuests]
                }));
            },

            seedMockCheckouts: () => {
                set((state) => {
                    const existingIds = new Set(state.checkouts.map(c => c.id));
                    const toAdd = (mockCheckoutsData as CheckoutRecord[]).filter(c => !existingIds.has(c.id));
                    return {
                        checkouts: [...state.checkouts, ...toAdd]
                    };
                });
            },
        }),
        {
            name: 'hms-storage-v4',
            version: 1,
        }
    )
);
