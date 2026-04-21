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

export type GuestType = 'W/I' | 'ONLINE' | 'RESERVATION' | 'HOUSE GUEST';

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
    advancePaid: number; // New field for History Epic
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
    id: string;              // 1. Bill No.
    roomNumber: string;      // 2. Room No.
    guestName: string;       // 3. Guest Name
    guestStateCity: string;  // 4. State / City
    companyGst: string;      // 5. Guest GST No.
    companyName: string;     // 6. Company Name
    checkInTime: string;     // 7 & 8. Check-in Date & Time (ISO String)
    checkOutTime: string;    // 9 & 10. Checkout Date & Time (ISO String)
    daysStayed: number;      // 11. Days Stayed
    rentPerDay: number;      // 12. Per Day Rate (₹)
    extraBedCharges: number; // 13. Extra Bed (₹)
    totalRent: number;       // 14. Total Rent (₹) (Per Day x Days)
    gstAmount: number;       // 15. GST Amount (₹)
    grandTotal: number;      // 16. Grand Total (₹)
    advance: number;         // 17. Advance (₹)
    balance: number;         // 18. Balance (₹)
    cash: number;            // 19. Cash (₹)
    refund: number;          // 20. Refund (₹)
    neft: number;            // 21. NEFT (₹)
    creditCard: number;      // 22. Credit Card (₹)
    btc: number;             // 23. B.T.C (₹)
    paymentMode: string;     // 24. Primary Payment Mode (UPI / Cash / CR. CARD / NEFT / CREDIT)
    notes?: string;          // 1.6 Additional editable remark field
}

export interface CreditClearanceTransaction {
    id: string;              // Receipt No
    billId: string;          // Bill No
    date: string;            // ISO String
    amountCleared: number;
    discount: number;
    paymentMode: string;
    remarks: string;
}

export interface AdvanceBooking {
    id: string;
    guestName: string;
    phone: string;
    address: string;
    idProofType: string;
    idProofNumber: string;
    checkInDate: string; // ISO Time
    days: number;
    roomsCount: number;
    roomType: string;
    assignedRoomNo?: string;
    advancePaid: number;
    advanceDate: string; // ISO Time
    paymentMode: string;
    status: 'PENDING' | 'CHECKED_IN' | 'CANCELLED';
}
