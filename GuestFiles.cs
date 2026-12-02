using System;
using System.IO;
using System.Data;
using System.Text;
using System.Linq;
using Microsoft.Win32;
using Microsoft.VisualBasic.FileIO;
internal partial class Desk {
    void ImportGuests(){
        var d=new OpenFileDialog{Filter="Guest CSV (Name,Phone)|*.csv"};if(d.ShowDialog()!=true)return;
        int count=0;using(var parser=new TextFieldParser(d.FileName,Encoding.UTF8,true)){
            parser.TextFieldType=FieldType.Delimited;parser.SetDelimiters(",");parser.HasFieldsEnclosedInQuotes=true;
            var header=parser.ReadFields();if(header==null||!header.SequenceEqual(new[]{"Name","Phone"},StringComparer.OrdinalIgnoreCase))throw new Exception("Use a CSV with the header Name,Phone.");
            db.Atomic(delegate{while(!parser.EndOfData){var row=parser.ReadFields();if(row==null||row.Length!=2)throw new Exception("Invalid CSV row near line "+parser.LineNumber);hotel.Guest(row[0],row[1]);count++;}});
        }status.Text="Guest import completed · "+count+" rows processed";
    }
    void ExportGuests(){
        var d=new SaveFileDialog{Filter="CSV|*.csv",FileName="Guests.csv"};if(d.ShowDialog()!=true)return;
        using(var file=new StreamWriter(d.FileName,false,new UTF8Encoding(true))){file.WriteLine("Name,Phone");foreach(DataRow row in db.Run("SELECT name,phone FROM guests ORDER BY name").Rows)file.WriteLine(string.Join(",",row.ItemArray.Select(x=>"\""+x.ToString().Replace("\"","\"\"")+"\"")));}status.Text="Guest export saved";
    }
}
