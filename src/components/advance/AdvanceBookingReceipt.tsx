import { forwardRef } from 'react';
import { AdvanceBooking } from '@/types';
import { format } from 'date-fns';
import { numberToWords } from '@/lib/numberToWords';

interface AdvanceBookingReceiptProps {
    booking: AdvanceBooking;
}

export const AdvanceBookingReceipt = forwardRef<HTMLDivElement, AdvanceBookingReceiptProps>(({
    booking
}, ref) => {

    const checkInDateObj = new Date(booking.checkInDate);
    const advanceDateObj = new Date(booking.advanceDate);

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

            {/* Split Header (Paid By + RECEIPT Title) */}
            <div className="flex justify-between items-start border-t-2 border-zinc-200 pt-6 mb-6">
                <div className="text-zinc-800 text-xs">
                    <h3 className="font-bold text-zinc-900 text-sm mb-1 uppercase tracking-wider">Paid By</h3>
                    <p className="uppercase font-semibold text-sm">{booking.guestName}</p>
                    {booking.phone && <p>{booking.phone}</p>}
                    {booking.address && <p className="uppercase">{booking.address}</p>}
                    {booking.idProofNumber && <p className="uppercase mt-1 text-zinc-500">{booking.idProofType} - {booking.idProofNumber}</p>}
                </div>
                <div className="text-right">
                    <h1 className="text-3xl font-bold tracking-widest text-zinc-900 uppercase">RECEIPT</h1>
                    <div className="mt-2 px-2 py-0.5 text-xs font-bold text-zinc-500 inline-block">
                        GSTIN: 37ENJPS8055P1ZU
                    </div>
                </div>
            </div>

            {/* Booking Details + Receipt Meta */}
            <div className="flex justify-between items-end mb-8 text-zinc-800 text-xs">
                <div>
                    <h3 className="font-bold text-zinc-900 text-sm mb-2 uppercase tracking-wider">Booking Details</h3>
                    <div className="grid grid-cols-[80px_1fr] gap-x-4 gap-y-1">
                        <span className="text-zinc-600">Check in</span>
                        <span>{format(checkInDateObj, 'EEEE, MMMM d, yyyy')}</span>
                        
                        <span className="text-zinc-600">Check-out</span>
                        <span>{format(new Date(checkInDateObj.getTime() + booking.days * 24 * 60 * 60 * 1000), 'EEEE, MMMM d, yyyy')}</span>
                        
                        <span className="text-zinc-600">Duration</span>
                        <span>{booking.days} Day(s)</span>

                        <span className="text-zinc-600">Rooms</span>
                        <span className="uppercase">{booking.roomsCount} x {booking.roomType}</span>
                        
                        {booking.assignedRoomNo && (
                            <>
                            <span className="text-zinc-600">Room No.</span>
                            <span className="uppercase font-semibold">{booking.assignedRoomNo}</span>
                            </>
                        )}
                    </div>
                </div>
                <div className="text-right">
                    <div className="grid grid-cols-[80px_1fr] gap-x-4 gap-y-1 text-right justify-items-end">
                        <span className="font-bold text-zinc-900">Receipt #</span>
                        <span>{booking.id}</span>
                        
                        <span className="font-bold text-zinc-900">Receipt Date</span>
                        <span>{format(advanceDateObj, 'dd-MM-yyyy')}</span>
                    </div>
                </div>
            </div>

            {/* Structured Table */}
            <table className="w-full text-xs text-left mb-8 border border-zinc-300">
                <thead className="bg-zinc-900 text-white">
                    <tr>
                        <th className="py-2.5 px-4 w-24 text-center font-semibold">Quantity</th>
                        <th className="py-2.5 px-4 font-semibold">Description</th>
                        <th className="py-2.5 px-4 text-right font-semibold">Unit Price</th>
                        <th className="py-2.5 px-4 text-right font-semibold">Amount</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                    <tr>
                        <td className="py-3 px-4 text-center">1.00</td>
                        <td className="py-3 px-4 uppercase font-semibold">Advance Payment - {booking.roomsCount} x {booking.roomType}</td>
                        <td className="py-3 px-4 text-right">₹{booking.advancePaid.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right">₹{booking.advancePaid.toFixed(2)}</td>
                    </tr>
                    
                    {/* Spacer */}
                    <tr><td colSpan={4} className="py-4 border-r border-zinc-200 border-l-transparent"></td></tr>
                    
                    {/* Totals attached to table */}
                    <tr className="border-t-2 border-zinc-300">
                        <td colSpan={2} className="border-r border-zinc-200"></td>
                        <td className="py-2 px-4 text-right text-zinc-600">Subtotal</td>
                        <td className="py-2 px-4 text-right">₹{booking.advancePaid.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colSpan={2} className="border-r border-zinc-200"></td>
                        <td className="py-2 px-4 text-right text-zinc-600">Tax</td>
                        <td className="py-2 px-4 text-right">₹0.00</td>
                    </tr>
                    <tr className="bg-zinc-100 font-bold border-t border-zinc-300 text-sm">
                        <td colSpan={2} className="border-r border-zinc-200 bg-white"></td>
                        <td className="py-3 px-4 text-right text-zinc-900">Total</td>
                        <td className="py-3 px-4 text-right text-zinc-900">₹{booking.advancePaid.toFixed(2)}</td>
                    </tr>
                </tbody>
            </table>

            {/* Notes Section */}
            <div className="text-zinc-800 text-xs mb-16">
                <h3 className="font-bold text-zinc-900 text-sm mb-2 uppercase tracking-wider">Notes</h3>
                <div className="space-y-1.5 text-zinc-700">
                    <p><span className="font-semibold text-zinc-900">Payment Mode:</span> {booking.paymentMode}</p>
                    <p><span className="font-semibold text-zinc-900">Amount in Words:</span> <span className="uppercase italic">{numberToWords(Math.round(booking.advancePaid))} RUPEES ONLY</span></p>
                    <p className="mt-4 pt-4 border-t border-zinc-200 text-[10px]">
                        Thank you for choosing Vaishnavi Inn. The advance amount will be adjusted against the final bill at checkout. 
                        Check-in time is 12:00 NOON. Rooms are subject to availability if arrival is delayed.
                    </p>
                </div>
            </div>

            <div className="flex justify-between items-end mt-16 px-4">
                <div className="text-center">
                    <div className="w-40 border-b border-black mb-1"></div>
                    <p className="text-xs font-bold">Guest Signature</p>
                </div>
                <div className="text-center">
                    <div className="w-40 border-b border-black mb-1"></div>
                    <p className="text-xs font-bold">Authorized Signatory</p>
                    <p className="text-[10px]">Vaishnavi Inn</p>
                </div>
            </div>

        </div>
    );
});

AdvanceBookingReceipt.displayName = 'AdvanceBookingReceipt';
