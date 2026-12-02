using System;
using System.Data;
using System.Globalization;
using System.IO;
using System.Linq;

internal sealed class Hotel {
    public readonly Database Db;
    public Hotel(Database db){ Db=db; }
    public static long Cash(string s){ decimal n=decimal.Parse(s,CultureInfo.InvariantCulture); if(n<0 || decimal.Round(n,2)!=n)throw new Exception("Enter a positive currency amount with up to two decimals."); return checked((long)(n*100)); }
    public static string Money(long p){return (p/100m).ToString("0.00",CultureInfo.InvariantCulture);}
    public static string Date(DateTime dt){return dt.ToString("yyyy-MM-dd HH:mm",CultureInfo.InvariantCulture);}
    public static DateTime ReadDate(string s){return DateTime.ParseExact(s,"yyyy-MM-dd HH:mm",CultureInfo.InvariantCulture);}
    public static string Required(string s){if(string.IsNullOrWhiteSpace(s))throw new Exception("Complete all required fields.");return s.Trim();}
    public string Guest(string name,string phone){
        name=Required(name); phone=Required(phone);
        Db.Run("INSERT OR IGNORE INTO guests(name,phone) VALUES("+Database.Q(name)+","+Database.Q(phone)+")");
        return Db.One("SELECT id FROM guests WHERE name="+Database.Q(name)+" AND phone="+Database.Q(phone));
    }
    public void Book(int room,string name,string phone,DateTime start,DateTime end,bool reserve,long rate,long advance,string mode){
        if(start>=end || rate<=0)throw new Exception("Check the arrival, departure and nightly rate.");
        if(!reserve && start>DateTime.Now.AddMinutes(1))throw new Exception("Check-in must be at or before the current time.");
        Db.Atomic(delegate{
            string a=Database.Q(Date(start)),b=Database.Q(Date(end));
            if(Db.One("SELECT num FROM rooms WHERE num="+room+" AND state='Available'")=="")throw new Exception("Room is unavailable.");
            if(Db.One("SELECT id FROM bookings WHERE room="+room+" AND (state IN ('Reserved','Occupied') AND arrival<"+b+" AND departure>"+a+(!reserve?" OR state='Occupied'":"")+")")!="")throw new Exception("Room is already booked for these dates.");
            string guest=Guest(name,phone);
            Db.Run("INSERT INTO bookings(room,guest,arrival,departure,state,rate,tax,grace) VALUES("+room+","+guest+","+a+","+b+","+Database.Q(reserve?"Reserved":"Occupied")+","+rate+",(SELECT value FROM settings WHERE key='tax'),(SELECT value FROM settings WHERE key='grace'))");
            if(advance>0)Payment(int.Parse(Db.One("SELECT last_insert_rowid()")),advance,mode);
        });
    }
    public void Arrive(int id){
        Db.Atomic(delegate{
            string now=Database.Q(Date(DateTime.Now));
            string room=Db.One("SELECT b.room FROM bookings b JOIN rooms r ON r.num=b.room WHERE b.id="+id+" AND b.state='Reserved' AND r.state='Available' AND b.departure>"+now);
            if(room=="")throw new Exception("Reservation has expired or the room is unavailable.");
            if(Db.One("SELECT id FROM bookings WHERE room="+room+" AND id<>"+id+" AND (state='Occupied' OR (state='Reserved' AND departure>"+now+" AND arrival<(SELECT departure FROM bookings WHERE id="+id+")))")!="")throw new Exception("Another stay overlaps this check-in.");
            Db.Run("UPDATE bookings SET arrival="+now+",state='Occupied' WHERE id="+id);
        });
    }
    public void Payment(int id,long amount,string mode){
        if(amount==0)throw new Exception("Enter a payment amount.");
        Db.Run("INSERT INTO payments(booking,amount,mode) VALUES("+id+","+amount+","+Database.Q(mode)+")");
    }
    public void Sale(int product,int qty,int? booking,string mode){
        if(qty<1)throw new Exception("Enter a positive whole quantity.");
        Db.Atomic(delegate{
            if(booking.HasValue && Db.One("SELECT id FROM bookings WHERE state='Occupied' AND id="+booking.Value)=="")throw new Exception("Select an occupied stay.");
            if(Db.One("SELECT id FROM products WHERE id="+product+" AND stock>="+qty)=="")throw new Exception("Insufficient stock.");
            Db.Run("INSERT INTO sales(booking,item,qty,amount,mode) SELECT "+(booking.HasValue?booking.ToString():"NULL")+",name,"+qty+",price*"+qty+","+Database.Q(booking.HasValue?"Room charge":mode)+" FROM products WHERE id="+product);
            Db.Run("UPDATE products SET stock=stock-"+qty+" WHERE id="+product);
        });
    }
    public long[] Quote(int id,DateTime end){
        DataTable t=Db.Run("SELECT arrival,rate,tax,grace FROM bookings WHERE state='Occupied' AND id="+id);
        if(t.Rows.Count==0)throw new Exception("Select an active stay.");
        DataRow row=t.Rows[0]; DateTime arrival=ReadDate(row[0].ToString());
        if(end<arrival)throw new Exception("Checkout precedes arrival.");
        long days=Math.Max(1,(long)Math.Ceiling((end-arrival-TimeSpan.FromMinutes(int.Parse(row[3].ToString()))).TotalDays));
        long rent=checked(days*long.Parse(row[1].ToString()));
        long tax=(long)decimal.Round(rent*decimal.Parse(row[2].ToString(),CultureInfo.InvariantCulture)/100,0,MidpointRounding.AwayFromZero);
        long extras=long.Parse(Db.One("SELECT coalesce(sum(amount),0) FROM sales WHERE booking="+id));
        long paid=long.Parse(Db.One("SELECT coalesce(sum(amount),0) FROM payments WHERE booking="+id));
        return new[]{days,rent,tax,extras,rent+tax+extras,paid,rent+tax+extras-paid};
    }
    public int Checkout(int id,DateTime end,string mode){
        int invoice=0;
        Db.Atomic(delegate{
            long[] q=Quote(id,end);
            if(q[6]!=0)Payment(id,q[6],mode);
            Db.Run("INSERT INTO invoices(booking,issued,days,rent,tax,extras,total,issuer) VALUES("+id+","+Database.Q(Date(end))+","+string.Join(",",q.Take(5))+",coalesce((SELECT value FROM settings WHERE key='issuer'),''))");
            invoice=int.Parse(Db.One("SELECT last_insert_rowid()"));
            Db.Run("UPDATE bookings SET state='Checked out',departure="+Database.Q(Date(end))+" WHERE id="+id);
        });return invoice;
    }
}
