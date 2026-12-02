using System;
internal partial class Desk {
    void Advance(int id){
        var f=Ask("Record advance",new Field("Amount received · ₹"),new Field("Payment method","Cash",Modes));if(f==null)return;
        if(db.One("SELECT id FROM bookings WHERE id="+id+" AND state IN ('Reserved','Occupied')")=="")throw new Exception("Select an open stay or reservation.");
        hotel.Payment(id,Hotel.Cash(f[0]),f[1]);refresh();
    }
    void Payments(){Table("SELECT p.id AS ID,b.room AS Room,g.name AS Guest,printf('%.2f',p.amount/100.0) AS Rupees,p.mode AS Method,datetime(p.created,'localtime') AS Recorded FROM payments p JOIN bookings b ON b.id=p.booking JOIN guests g ON g.id=b.guest ORDER BY p.id DESC");}
}
