using System;
using System.Data;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

internal sealed class Database : IDisposable
{
    private IntPtr handle;
    private delegate int Row(IntPtr state, int count, IntPtr values, IntPtr names);
    [DllImport("winsqlite3", CallingConvention=CallingConvention.Cdecl)] static extern int sqlite3_open(byte[] path, out IntPtr db);
    [DllImport("winsqlite3", CallingConvention=CallingConvention.Cdecl)] static extern int sqlite3_close(IntPtr db);
    [DllImport("winsqlite3", CallingConvention=CallingConvention.Cdecl)] static extern int sqlite3_exec(IntPtr db, byte[] sql, Row callback, IntPtr context, out IntPtr error);
    [DllImport("winsqlite3", CallingConvention=CallingConvention.Cdecl)] static extern void sqlite3_free(IntPtr ptr);
    static byte[] Utf(string s) { return Encoding.UTF8.GetBytes(s+"\0"); }
    static string Decode(IntPtr p) {
        if(p==IntPtr.Zero) return "";
        int n=0; while(Marshal.ReadByte(p,n)!=0) n++;
        byte[] b=new byte[n]; Marshal.Copy(p,b,0,n); return Encoding.UTF8.GetString(b);
    }
    public static string Q(string value) {
        if(value.IndexOf('\0')>=0) throw new ArgumentException("Invalid text character.");
        return "'"+value.Replace("'","''")+"'";
    }
    public Database(string file) {
        if(sqlite3_open(Utf(file),out handle)!=0) { Dispose(); throw new IOException("Could not open the hotel database."); }
        Run("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;");
    }
    public DataTable Run(string sql) {
        DataTable table=new DataTable();
        Row row=delegate(IntPtr state,int count,IntPtr values,IntPtr names) {
            object[] data=new object[count];
            for(int i=0;i<count;i++){
                if(table.Columns.Count<=i) table.Columns.Add(Decode(Marshal.ReadIntPtr(names,i*IntPtr.Size)));
                data[i]=Decode(Marshal.ReadIntPtr(values,i*IntPtr.Size));
            }
            table.Rows.Add(data); return 0;
        };
        IntPtr err;
        if(sqlite3_exec(handle,Utf(sql),row,IntPtr.Zero,out err)!=0) {
            string detail=Decode(err); sqlite3_free(err); throw new InvalidOperationException(detail);
        }
        return table;
    }
    public string One(string sql) { DataTable t=Run(sql); return t.Rows.Count==0?"":t.Rows[0][0].ToString(); }
    public void Atomic(Action action) { Run("BEGIN IMMEDIATE"); try { action(); Run("COMMIT"); } catch { Run("ROLLBACK"); throw; } }
    public void Initialize() {
        Atomic(delegate {
            Run(@"CREATE TABLE IF NOT EXISTS rooms(num INTEGER PRIMARY KEY, category TEXT, rate INTEGER, state TEXT DEFAULT 'Available');
CREATE TABLE IF NOT EXISTS guests(id INTEGER PRIMARY KEY,name TEXT NOT NULL,phone TEXT NOT NULL, UNIQUE(name,phone));
CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY,room INTEGER REFERENCES rooms,guest INTEGER REFERENCES guests,arrival TEXT,departure TEXT,state TEXT,rate INTEGER, tax REAL,grace INTEGER);
CREATE UNIQUE INDEX IF NOT EXISTS occupied ON bookings(room) WHERE state='Occupied';
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY,booking INTEGER REFERENCES bookings,amount INTEGER,mode TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT UNIQUE,price INTEGER,stock INTEGER CHECK(stock>=0));
CREATE TABLE IF NOT EXISTS sales(id INTEGER PRIMARY KEY,booking INTEGER REFERENCES bookings,item TEXT,qty INTEGER,amount INTEGER,mode TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS invoices(id INTEGER PRIMARY KEY,booking INTEGER UNIQUE REFERENCES bookings,issued TEXT,days INTEGER,rent INTEGER,tax INTEGER,extras INTEGER,total INTEGER);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT);
INSERT OR IGNORE INTO settings VALUES('grace','120'),('tax','5');");
            if(One("SELECT name FROM pragma_table_info('invoices') WHERE name='issuer'")=="")
                Run("ALTER TABLE invoices ADD COLUMN issuer TEXT NOT NULL DEFAULT ''");
            for(int floor=1;floor<=4;floor++) for(int i=1;i<=5;i++){
                string category=i==5?"Single":(i==2||i==3?"Premium":"Executive");
                Run("INSERT OR IGNORE INTO rooms(num,category,rate) VALUES("+ (floor*100+i)+","+Q(category)+","+(i==5?150000:category=="Premium"?250000:200000)+")");
            }
        });
    }
    public void Dispose(){ if(handle!=IntPtr.Zero){sqlite3_close(handle);handle=IntPtr.Zero;} }
}
