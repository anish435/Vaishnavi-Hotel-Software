import { subDays, format, parse, set } from 'date-fns';
import rawData from '../../data.json';
import { CheckoutRecord, Guest } from '@/types';
import { INITIAL_ROOMS } from './constants';

type RawTransaction = {
    bill_no_r_no?: string | null;
    name_state?: string | null;
    guest_gst?: string | null;
    checkout_dt_tm?: string | null;
    per?: string | null;
    days?: string | null;
    t_rent?: string | null;
    ext_bd?: string | null;
    tot_gst?: string | null;
    total?: string | null;
    advance?: string | null;
    balance?: string | null;
    bala_cash?: string | null;
    refund?: string | null;
    b_neft?: string | null;
    cr_card?: string | null;
    b_tc?: string | null;
    mode?: string | null;
    note?: string | null;
};

type RawReport = {
    report_title?: string;
    date_range?: string;
    transactions?: RawTransaction[];
};

const report = rawData as RawReport;
const roomNumbers = new Set(INITIAL_ROOMS.map((room) => room.number));

function cleanLine(value: string) {
    return value.replace(/\s+/g, ' ').trim();
}

function splitLines(value?: string | null) {
    if (!value) return [];
    return value
        .split(/\n+/)
        .map(cleanLine)
        .filter(Boolean);
}

function parseAmount(value?: string | null) {
    if (!value) return 0;
    const normalized = value.replace(/,/g, '');
    const match = normalized.match(/-?\d+(?:\.\d+)?/);
    return match ? Number.parseFloat(match[0]) : 0;
}

function parseInteger(value?: string | null) {
    const amount = parseAmount(value);
    return Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
}

function extractNumericTokens(value?: string | null) {
    if (!value) return [];
    return value.match(/\b\d{3,4}\b/g) ?? [];
}

function parseCheckoutDate(value?: string | null) {
    if (!value) return null;

    const lines = splitLines(value);
    const joined = cleanLine(lines.join(' '));
    const candidates = [
        ...lines,
        joined,
        joined.replace(/\s+/g, ' '),
    ];

    for (const candidate of candidates) {
        for (const pattern of ['d-MMM-yy HH:mm', 'HH:mm d-MMM-yy']) {
            const parsed = parse(candidate, pattern, new Date());
            if (!Number.isNaN(parsed.getTime())) {
                return set(parsed, { seconds: 0, milliseconds: 0 });
            }
        }
    }

    return null;
}

function normalizePaymentMode(mode?: string | null, btcField?: string | null) {
    const source = `${mode ?? ''} ${btcField ?? ''}`.toUpperCase();
    if (source.includes('CARD')) return 'Credit Card';
    if (source.includes('NEFT')) return 'NEFT';
    if (source.includes('UPI')) return 'UPI';
    if (source.includes('CASH')) return 'Cash';
    if (source.includes('BTC') || source.includes('B.T.C') || source.includes('CREDIT')) return 'B.T.C';
    if (source.includes('REF')) return 'Refund';
    return 'Cash';
}

function parseGuestName(nameState?: string | null) {
    const lines = splitLines(nameState);
    if (lines.length === 0) return 'Unknown Guest';

    const preferred = lines
        .filter((line) => /[A-Za-z]/.test(line))
        .slice(-2)
        .join(' ')
        .trim();

    return preferred || lines.join(' ') || 'Unknown Guest';
}

function parseGuestStateCity(nameState?: string | null) {
    const lines = splitLines(nameState);
    return lines.join(', ') || 'N/A';
}

function parseCompanyName(billRoom?: string | null, gst?: string | null) {
    const textLines = splitLines(billRoom).filter((line) => !/^\d{3,4}$/.test(line));
    const joined = textLines.join(' ').trim();

    if (joined) return joined;
    if (gst) return 'Corporate Guest';
    return 'Individual';
}

function parseRoomAndBillId(txn: RawTransaction, index: number) {
    const billRoomTokens = extractNumericTokens(txn.bill_no_r_no);
    const nameStateTokens = extractNumericTokens(txn.name_state);
    const combined = [...billRoomTokens, ...nameStateTokens];

    const roomNumber = combined.find((token) => roomNumbers.has(token)) ?? 'N/A';
    const billId =
        billRoomTokens.find((token) => token !== roomNumber) ??
        combined.find((token) => token !== roomNumber) ??
        `IMP-${String(index + 1).padStart(4, '0')}`;

    return { roomNumber, billId };
}

function parseTransaction(txn: RawTransaction, index: number): CheckoutRecord | null {
    if (txn.note || !txn.checkout_dt_tm) return null;

    const checkoutDate = parseCheckoutDate(txn.checkout_dt_tm);
    const { roomNumber, billId } = parseRoomAndBillId(txn, index);
    const daysStayed = parseInteger(txn.days);
    const grandTotal = parseAmount(txn.total);

    if (!checkoutDate || roomNumber === 'N/A' || daysStayed <= 0 || grandTotal <= 0) {
        return null;
    }

    const paymentMode = normalizePaymentMode(txn.mode, txn.b_tc);
    const parsedBalanceAmount = parseAmount(txn.balance);
    let cash = parseAmount(txn.bala_cash);
    let neft = parseAmount(txn.b_neft);
    let creditCard = parseAmount(txn.cr_card);
    const btc = parseAmount(txn.b_tc);
    let balance = paymentMode === 'B.T.C' ? parsedBalanceAmount : 0;

    // Historical report rows often keep the settled amount in "balance" and only
    // record the actual payment mode in the text column. Convert those rows into
    // the app's semantics where "balance" means an outstanding due.
    if (parsedBalanceAmount > 0 && cash + neft + creditCard + btc === 0) {
        if (paymentMode === 'Cash') cash = parsedBalanceAmount;
        if (paymentMode === 'UPI' || paymentMode === 'NEFT') neft = parsedBalanceAmount;
        if (paymentMode === 'Credit Card') creditCard = parsedBalanceAmount;
        if (paymentMode === 'B.T.C') balance = parsedBalanceAmount;
    }

    const checkoutIso = checkoutDate.toISOString();
    const checkInTime = subDays(checkoutDate, Math.max(daysStayed - 1, 0)).toISOString();

    return {
        id: billId || `IMP-${index + 1}`,
        roomNumber,
        guestName: parseGuestName(txn.name_state),
        guestStateCity: parseGuestStateCity(txn.name_state),
        companyGst: txn.guest_gst?.trim() || 'N/A',
        companyName: parseCompanyName(txn.bill_no_r_no, txn.guest_gst),
        checkInTime,
        checkOutTime: checkoutIso,
        daysStayed,
        rentPerDay: parseAmount(txn.per),
        extraBedCharges: parseAmount(txn.ext_bd),
        totalRent: parseAmount(txn.t_rent),
        gstAmount: parseAmount(txn.tot_gst),
        grandTotal,
        advance: parseAmount(txn.advance),
        balance,
        cash,
        refund: parseAmount(txn.refund),
        neft,
        creditCard,
        btc,
        paymentMode,
        notes: report.report_title ? `Imported from ${report.report_title}` : 'Imported sample data',
    };
}

export const SAMPLE_CHECKOUTS: CheckoutRecord[] = (report.transactions ?? [])
    .map((txn, index) => parseTransaction(txn, index))
    .filter((txn): txn is CheckoutRecord => Boolean(txn));

export const SAMPLE_GUESTS: Guest[] = Array.from(
    new Map(
        SAMPLE_CHECKOUTS.map((checkout, index) => [
            `${checkout.guestName}-${checkout.companyName}`,
            {
                id: `sample-guest-${index + 1}`,
                name: checkout.guestName,
                phone1: `900000${String(index + 1).padStart(4, '0')}`,
                phone2: '',
                address: checkout.guestStateCity,
                city: checkout.guestStateCity.split(',')[0]?.trim() || 'Unknown',
                nationality: 'Indian',
                isForeigner: false,
                idProofType: 'Imported',
                idProofNumber: `IMP-${index + 1}`,
                companyName: checkout.companyName === 'Individual' ? '' : checkout.companyName,
                passportNumber: '',
                visaNumber: '',
            } satisfies Guest,
        ])
    ).values()
);

export const SAMPLE_DATE_RANGE = {
    from:
        SAMPLE_CHECKOUTS.length > 0
            ? format(new Date(Math.min(...SAMPLE_CHECKOUTS.map((item) => new Date(item.checkOutTime).getTime()))), 'yyyy-MM-dd')
            : format(new Date(), 'yyyy-MM-dd'),
    to:
        SAMPLE_CHECKOUTS.length > 0
            ? format(new Date(Math.max(...SAMPLE_CHECKOUTS.map((item) => new Date(item.checkOutTime).getTime()))), 'yyyy-MM-dd')
            : format(new Date(), 'yyyy-MM-dd'),
};
