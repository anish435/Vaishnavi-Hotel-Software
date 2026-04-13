import { forwardRef } from 'react';
import { Room, Guest, CheckIn } from '@/types';
import { format } from 'date-fns';
import { numberToWords } from '@/lib/numberToWords';

interface BillInvoiceProps {
    room: Room;
    guest: Guest;
    checkIn: CheckIn;
    checkoutDate: Date;
    days: number;
    totalAmount: number;
}

export const BillInvoice = forwardRef<HTMLDivElement, BillInvoiceProps>(({
    room, guest, checkIn, checkoutDate, days, totalAmount
}, ref) => {

    const checkInDateObj = new Date(checkIn.checkInDate);

    // Calculations
    const rentAmount = checkIn.rentPerDay * days;
    const extraGuestAmount = (checkIn.extraGuests * 500) * days;
    const subTotal = rentAmount + extraGuestAmount;

    // Tax breakdown (Simulated Logic based on user request "Include Tax" toggle)
    const isTaxIncluded = checkIn.includeTax;
    let taxableValue = subTotal;
    let taxAmount = 0;

    if (isTaxIncluded) {
        // Back-calculate basic from inclusive (Total = Basic * 1.05)
        taxableValue = subTotal / 1.05;
        taxAmount = subTotal - taxableValue;
    } else {
        // Exclusive
        taxAmount = subTotal * 0.05;
    }

    const cgst = taxAmount / 2;
    const sgst = taxAmount / 2;
    const finalTotal = isTaxIncluded ? subTotal : (subTotal + taxAmount);

    return (
        <div ref={ref} className="w-[210mm] min-h-[297mm] p-8 mx-auto bg-white text-black font-serif text-sm relative">
            {/* Inline Styles for Print specific behavior */}
            <style jsx global>{`
        @media print {
          @page { size: A4; margin: 0; }
          body { -webkit-print-color-adjust: exact; }
          .print-hidden { display: none; }
        }
      `}</style>

            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-zinc-800 pb-2 mb-2">
                {/* Logo Section */}
                <div className="w-1/3">
                    <img
                        src="/logo_invoice.png"
                        alt="Vaishnavi Inn Logo"
                        className="w-48 h-auto object-contain"
                    />
                </div>

                <div className="text-right w-2/3">
                    <h2 className="font-bold text-lg">VAISHNAVI INN</h2>
                    <p className="text-xs"># 87-1-28, Opp Shelton Hotel Out Gate,</p>
                    <p className="text-xs">Ayyapa Nagar, Rajamundry</p>
                    <p className="text-xs font-bold mt-1">Ph: 9849737649, 8341148484</p>
                </div>
            </div>

            <div className="flex justify-between items-center mb-4">
                <div></div>
                <h1 className="text-xl font-bold uppercase tracking-wider underline underline-offset-4">TAX INVOICE</h1>
                <div className="border border-red-800 px-2 py-0.5 text-xs font-bold text-red-800">
                    GSTIN: 37ENJPS8055P1ZU
                </div>
            </div>

            {/* Bill Meta */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-xs mb-4 border-b border-zinc-300 pb-4">
                <div className="grid grid-cols-[80px_1fr] gap-1">
                    <span className="font-semibold">BILL NO :</span>
                    <span>{Math.floor(Math.random() * 1000) + 1000}</span>

                    <span className="font-semibold">NAME :</span>
                    <span className="uppercase">{guest.name}</span>

                    <span className="font-semibold">ADDRESS :</span>
                    <span className="uppercase">{guest.address || 'N/A'}, {guest.city}</span>

                    <span className="font-semibold">GST IN :</span>
                    <span>{guest.idProofNumber}</span>
                </div>

                <div className="grid grid-cols-[100px_1fr] gap-1 text-right">
                    <span className="font-semibold">ROOM NO :</span>
                    <span className="font-bold">{room.number}</span>

                    <span className="font-semibold">ROOM TYPE :</span>
                    <span className="uppercase">{room.type}</span>

                    <span className="font-semibold">CHECKIN :</span>
                    <span>{format(checkInDateObj, 'dd-MMM-yy hh:mm a')}</span>

                    <span className="font-semibold">CHECKOUT :</span>
                    <span>{format(checkoutDate, 'dd-MMM-yy hh:mm a')}</span>

                    <span className="font-semibold">PAX :</span>
                    <span>1 + {checkIn.extraGuests}</span>
                </div>
            </div>

            {/* Items Table */}
            <table className="w-full text-xs text-left mb-6">
                <thead>
                    <tr className="border-b border-zinc-800 font-bold uppercase">
                        <th className="py-2 w-16">HSN/SAC</th>
                        <th className="py-2">Description</th>
                        <th className="py-2 text-right">Rate</th>
                        <th className="py-2 text-center">Days</th>
                        <th className="py-2 text-right">Amount</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-zinc-300">
                    <tr>
                        <td className="py-2 align-top text-zinc-500">996311</td>
                        <td className="py-2 align-top font-semibold">ROOM RENT</td>
                        <td className="py-2 align-top text-right">{checkIn.rentPerDay.toFixed(2)}</td>
                        <td className="py-2 align-top text-center">{days}</td>
                        <td className="py-2 align-top text-right font-bold">{(checkIn.rentPerDay * days).toFixed(2)}</td>
                    </tr>
                    {checkIn.extraGuests > 0 && (
                        <tr>
                            <td className="py-2 align-top text-zinc-500">996311</td>
                            <td className="py-2 align-top font-semibold">EXTRA PERSON</td>
                            <td className="py-2 align-top text-right">{(checkIn.extraGuests * 500).toFixed(2)}</td>
                            <td className="py-2 align-top text-center">{days}</td>
                            <td className="py-2 align-top text-right font-bold">{(checkIn.extraGuests * 500 * days).toFixed(2)}</td>
                        </tr>
                    )}

                    {/* Spacer */}
                    <tr><td colSpan={5} className="py-4"></td></tr>

                    <tr className="border-t border-zinc-300">
                        <td colSpan={3}></td>
                        <td className="py-1 text-right font-bold">SUB TOTAL</td>
                        <td className="py-1 text-right font-bold">{subTotal.toFixed(2)}</td>
                    </tr>

                    <tr>
                        <td colSpan={2}></td>
                        <td className="py-1 text-right text-zinc-500">CGST @ 2.5%</td>
                        <td className="py-1"></td>
                        <td className="py-1 text-right">{cgst.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colSpan={2}></td>
                        <td className="py-1 text-right text-zinc-500">SGST @ 2.5%</td>
                        <td className="py-1"></td>
                        <td className="py-1 text-right">{sgst.toFixed(2)}</td>
                    </tr>
                    <tr className="border-b border-zinc-800">
                        <td className="py-1 text-zinc-500">996311</td>
                        <td className="py-1">TOTAL GST @ 5%</td>
                        <td colSpan={2} className="py-1"></td>
                        <td className="py-1 text-right font-semibold">{taxAmount.toFixed(2)}</td>
                    </tr>
                </tbody>
            </table>

            {/* Footer Totals */}
            <div className="flex justify-between items-start pt-4 border-t-2 border-black">
                <div className="w-2/3 pr-8">
                    <p className="font-semibold text-xs mb-1">In Words:</p>
                    <p className="text-sm italic uppercase bg-zinc-100 p-1 mb-4">
                        {numberToWords(Math.round(finalTotal))} RUPEES ONLY
                    </p>

                    <div className="text-[10px] text-zinc-600 space-y-1">
                        <p>I agree that my liability for this bill is not waived and agree to be held personally liable in the event that the indicated person/company fails to pay for any part of the full amount.</p>
                        <p className="mt-2 font-bold text-black border-t border-zinc-300 pt-1">Advance's Details :</p>
                    </div>
                </div>

                <div className="w-1/3 text-right space-y-2">
                    <div className="flex justify-between text-lg font-bold">
                        <span>TOTAL AMOUNT</span>
                        <span>{finalTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>Advance Paid</span>
                        <span>0.00</span>
                    </div>
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>Pending Amt</span>
                        <span>{finalTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-8 right-8 text-center">
                <div className="h-12"></div>
                <p className="text-xs font-bold border-t border-black pt-1 px-4">Authorized Signature</p>
            </div>

        </div>
    );
});

BillInvoice.displayName = 'BillInvoice';
