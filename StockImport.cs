using System;
using System.Globalization;
using System.Linq;
using System.Text;
using Microsoft.VisualBasic.FileIO;
using Microsoft.Win32;
internal partial class Desk {
    void ImportStock(){
        var dialog=new OpenFileDialog{Filter="Inventory CSV (Name,Price,Stock)|*.csv"};
        if(dialog.ShowDialog()!=true)return;
        int added=0;
        using(var parser=new TextFieldParser(dialog.FileName,Encoding.UTF8,true)){
            parser.SetDelimiters(",");parser.HasFieldsEnclosedInQuotes=true;
            var header=parser.ReadFields();
            if(header==null||!header.SequenceEqual(new[]{"Name","Price","Stock"},StringComparer.OrdinalIgnoreCase))throw new Exception("Use a CSV with the header Name,Price,Stock.");
            db.Atomic(delegate{
                while(!parser.EndOfData){
                    var row=parser.ReadFields();if(row==null||row.Length!=3)throw new Exception("Invalid inventory row near line "+parser.LineNumber);
                    string name=Database.Q(Hotel.Required(row[0]));long price=Hotel.Cash(row[1]);int qty=int.Parse(row[2],CultureInfo.InvariantCulture);
                    if(qty<0)throw new Exception("Stock must be zero or greater.");
                    if(db.One("SELECT id FROM products WHERE name="+name)!="")throw new Exception("Product already exists: "+row[0]+". The import was rolled back.");
                    db.Run("INSERT INTO products(name,price,stock) VALUES("+name+","+price+","+qty+")");added++;
                }
            });
        }
        status.Text="Inventory import completed · "+added+" products added";
    }
}
