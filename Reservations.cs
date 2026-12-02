using System;
using System.Windows.Controls;
internal partial class Desk {
    void NewBooking(int room,bool reserve){
        var f=Ask(reserve?"Reserve a room":"Guest check-in",new Field("Room number",room.ToString()),new Field("Guest name"),new Field("Phone"),new Field("Arrival · yyyy-MM-dd HH:mm",Hotel.Date(DateTime.Now)),new Field("Departure · yyyy-MM-dd HH:mm",Hotel.Date(DateTime.Now.AddDays(1))),new Field("Nightly rate · leave blank for room tariff"),new Field("Advance received · ₹","0"),new Field("Advance payment method","Cash",Modes));
        if(f==null)return;int num=int.Parse(f[0]);string rate=db.One("SELECT rate FROM rooms WHERE num="+num);if(rate=="")throw new Exception("Unknown room.");
        hotel.Book(num,f[1],f[2],Hotel.ReadDate(f[3]),Hotel.ReadDate(f[4]),reserve,f[5]==""?long.Parse(rate):Hotel.Cash(f[5]),Hotel.Cash(f[6]),f[7]);refresh();
    }
    void Reservations(){
        DataGrid grid=null;Actions(Button("Reserve room",()=>NewBooking(101,true)),Button("Check in selected",()=>{hotel.Arrive(Selected(grid));refresh();}),Button("Record advance",()=>Advance(Selected(grid))),Button("Cancel reservation",()=>{
            int id=Selected(grid);if(!Confirm("Cancel this reservation and record a refund of any advance?"))return;
            var f=Ask("Refund method",new Field("Actual payment method","Cash",Modes));if(f==null)return;
            db.Atomic(delegate{long paid=long.Parse(db.One("SELECT coalesce(sum(amount),0) FROM payments WHERE booking="+id));if(paid>0)hotel.Payment(id,-paid,f[0]);db.Run("UPDATE bookings SET state='Cancelled' WHERE id="+id+" AND state='Reserved'");});refresh();
        }));
        grid=Table("SELECT b.id AS ID,b.room AS Room,g.name AS Guest,b.arrival AS Arrival,b.departure AS Departure FROM bookings b JOIN guests g ON g.id=b.guest WHERE b.state='Reserved' ORDER BY b.arrival");
    }
}
