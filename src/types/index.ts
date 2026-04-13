export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'NOT_READY' | 'MAINTENANCE' | 'BLOCKED';

export type RoomType = 'SINGLE' | 'EXECUTIVE' | 'PREMIUM';

export interface Room {
    id: string; // "101"
    number: string;
    floor: number;
    type: RoomType;
    baseRent: number;
    status: RoomStatus;
}

export type GuestType = 'ONLINE' | 'RESERVATION' | 'HOUSE_GUEST';

export interface Guest {
    id: string;
    name: string;
    phone1: string;
    phone2?: string;
    address?: string;
    city?: string;
    nationality: string;
    isForeigner: boolean;
    idProofType: string;
    idProofNumber: string;
    companyName?: string;
    visaNumber?: string;
    passportNumber?: string;
}

export interface CheckIn {
    id: string;
    roomId: string;
    guestId: string;
    type: GuestType;
    bookingId?: string;
    checkInDate: string; // ISO string
    checkOutDate: string; // ISO string
    rentPerDay: number;
    gstPercent: number;
    includeTax: boolean;
    extraGuests: number;
    status: 'ACTIVE' | 'CLOSED';
}

export interface BillItem {
    id: string;
    description: string;
    amount: number;
    timestamp: string;
}

export interface Bill {
    id: string;
    checkInId: string;
    items: BillItem[];
    totalAmount: number;
    status: 'OPEN' | 'PAID';
}

export interface CheckoutRecord {
    id: string;
    roomNumber: string;
    guestName: string;
    phone: string;
    checkInTime: string;
    checkOutTime: string;
    daysStayed: number;
    totalAmount: number;
    paymentMode?: string; // Phase 2 prep
}
