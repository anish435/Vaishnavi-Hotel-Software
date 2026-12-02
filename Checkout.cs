using System;
using System.Data;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Documents;
using System.Windows.Media;
internal partial class Desk {
    void CloseStay(int id){
        DateTime end=Hotel.ReadDate(Hotel.Date(DateTime.Now));long[] q=hotel.Quote(id,end);
        var f=Ask("Review checkout",new Field("Days "+q[0]+"   ·   Room rent ₹"+Hotel.Money(q[1])+"\nGST ₹"+Hotel.Money(q[2])+"   ·   Drinks ₹"+Hotel.Money(q[3])+"\nTotal ₹"+Hotel.Money(q[4])+"   ·   Advances ₹"+Hotel.Money(q[5])+"\n"+(q[6]<0?"Refund ₹":"Collect ₹")+Hotel.Money(Math.Abs(q[6]))+"\nSettlement method","Cash",Modes));if(f==null)return;
        if(!Confirm("Confirm settlement and finalize the invoice?"))return;
        int invoice=hotel.Checkout(id,end,f[0]);refresh();Invoice(invoice);
    }
    void Invoices(){
        DataGrid grid=null;Actions(Button("View or print invoice",()=>Invoice(Selected(grid))));grid=Table("SELECT i.id AS Invoice,b.room AS Room,g.name AS Guest,i.issued AS Issued,printf('%.2f',i.total/100.0) AS Rupees FROM invoices i JOIN bookings b ON b.id=i.booking JOIN guests g ON g.id=b.guest ORDER BY i.id DESC");
    }
    void Invoice(int id){
        var r=db.Run("SELECT i.*,b.room,b.arrival,b.rate,b.tax AS ratepercent,g.name,g.phone FROM invoices i JOIN bookings b ON b.id=i.booking JOIN guests g ON g.id=b.guest WHERE i.id="+id).Rows[0];
        var doc=new FlowDocument{FontFamily=new FontFamily("Segoe UI"),FontSize=14,Foreground=Brushes.Black,Background=Brushes.White,PagePadding=new Thickness(35),ColumnWidth=990};
        Action<string,double> line=(s,size)=>doc.Blocks.Add(new Paragraph(new Run(s)){FontSize=size});
        line("VAISHNAVI INN",25);line("Rajahmundry · Invoice "+id.ToString("D6"),16);
        string issuer=db.One("SELECT value FROM settings WHERE key='issuer'");if(issuer!="")line(issuer,13);
        line(r["name"]+"   ·   Room "+r["room"],16);line(r["arrival"]+"   —   "+r["issued"],13);
        line("Room rent     "+r["days"]+" day(s) × ₹"+Hotel.Money(long.Parse(r["rate"].ToString()))+"     ₹"+Hotel.Money(long.Parse(r["rent"].ToString())),14);
        line("GST ("+r["ratepercent"]+"%)     ₹"+Hotel.Money(long.Parse(r["tax"].ToString())),14);
        foreach(DataRow s in db.Run("SELECT item,qty,amount FROM sales WHERE booking="+r["booking"]).Rows)line(s[0]+" × "+s[1]+"     ₹"+Hotel.Money(long.Parse(s[2].ToString())),14);
        line("Total     ₹"+Hotel.Money(long.Parse(r["total"].ToString())),21);
        foreach(DataRow p in db.Run("SELECT mode,amount FROM payments WHERE booking="+r["booking"]+" ORDER BY id").Rows)line(p[0]+"     ₹"+Hotel.Money(long.Parse(p[1].ToString())),13);
        var window=new Window{Title="Invoice "+id,Width=650,Height=680,Owner=this,WindowStartupLocation=WindowStartupLocation.CenterOwner};var panel=new DockPanel();window.Content=panel;
        var print=Button("Print invoice",()=>{var d=new PrintDialog();if(d.ShowDialog()==true){doc.PageWidth=d.PrintableAreaWidth;doc.PageHeight=d.PrintableAreaHeight;d.PrintDocument(((IDocumentPaginatorSource)doc).DocumentPaginator,"Vaishnavi Inn invoice "+id);}});DockPanel.SetDock(print,Dock.Top);panel.Children.Add(print);panel.Children.Add(new FlowDocumentScrollViewer{Document=doc});window.ShowDialog();
    }
}
