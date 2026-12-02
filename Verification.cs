using System;
using System.IO;
internal static class Verification {
    static void Check(bool ok,string message){if(!ok)throw new Exception(message);}
    public static void Run(string folder){
        Directory.CreateDirectory(folder);string file=Path.Combine(folder,Guid.NewGuid()+".db"),copy=file+".backup",restored=file+".restored";
        try{using(var db=new Database(file)){
            db.Initialize();var h=new Hotel(db);Check(db.One("SELECT count(*) FROM rooms")=="20","Room count");
            DateTime arrival=Hotel.ReadDate("2025-02-01 10:00");h.Book(101,"Test guest","000",arrival,arrival.AddDays(2),true,200000,50000,"UPI");
            bool blocked=false;try{h.Book(101,"Other guest","001",arrival,arrival.AddDays(1),true,200000,0,"Cash");}catch(InvalidOperationException){blocked=true;}catch(Exception){blocked=true;}Check(blocked,"Overlapping reservation");
            db.Run("UPDATE bookings SET state='Occupied' WHERE id=1");
            Check(h.Quote(1,arrival.AddHours(26))[0]==1 && h.Quote(1,arrival.AddHours(26).AddMinutes(1))[0]==2,"Grace boundary");
            db.Run("INSERT INTO products(name,price,stock) VALUES('Water',2000,2)");h.Sale(1,1,1,"Cash");h.Sale(1,1,null,"UPI");
            bool empty=false;try{h.Sale(1,1,1,"Cash");}catch(Exception){empty=true;}Check(empty,"Stock constraint");
            int id=h.Checkout(1,arrival.AddHours(25),"Cash");
            Check(id==1 && db.One("SELECT total FROM invoices")=="212000" && db.One("SELECT sum(amount) FROM payments")=="212000","Invoice and advance settlement");
            bool duplicate=false;try{h.Checkout(1,arrival.AddHours(25),"Cash");}catch(Exception){duplicate=true;}Check(duplicate,"Duplicate invoice");
            Backup.Save(file,copy,"test-only-passphrase");Backup.Decode(copy,"test-only-passphrase",restored);
            using(var b=new Database(restored))Check(b.One("SELECT total FROM invoices")=="212000","Backup restore");
            bool rejected=false;try{Backup.Decode(copy,"wrong passphrase",restored+".bad");}catch(System.Security.Cryptography.CryptographicException){rejected=true;}Check(rejected,"Backup authentication");
        }File.WriteAllText(Path.Combine(folder,"verification.txt"),"PASS: rooms, conflicts, grace boundary, stock, settlement, duplicate checkout and encrypted restore.");}
        finally{foreach(string p in new[]{file,copy,restored,restored+".bad"})if(File.Exists(p))File.Delete(p);}
    }
}
