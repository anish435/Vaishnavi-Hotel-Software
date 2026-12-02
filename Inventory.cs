using System;
using System.Data;
using System.Linq;
using System.Windows.Controls;
internal partial class Desk {
    void Products(){
        DataGrid grid=null;Actions(Button("Add product",()=>{var f=Ask("Add product",new Field("Product name"),new Field("Selling price · ₹"),new Field("Opening stock","0"));if(f==null)return;db.Run("INSERT INTO products(name,price,stock) VALUES("+Database.Q(Hotel.Required(f[0]))+","+Hotel.Cash(f[1])+","+int.Parse(f[2])+")");refresh();}),
        Button("Restock selected",()=>{int id=Selected(grid);var f=Ask("Restock",new Field("Units received"));if(f==null)return;int n=int.Parse(f[0]);if(n<=0)throw new Exception("Enter a positive quantity.");db.Run("UPDATE products SET stock=stock+"+n+" WHERE id="+id);refresh();}),Button("Walk-in sale",()=>Sell(null)));
        grid=Table("SELECT id AS ID,name AS Product,printf('%.2f',price/100.0) AS Price,stock AS Stock FROM products ORDER BY name");
    }
    void Sell(int? stay){
        var options=db.Run("SELECT id,name,stock FROM products WHERE stock>0 ORDER BY name").Rows.Cast<DataRow>().Select(r=>r[0]+" · "+r[1]+" ("+r[2]+")").ToArray();
        if(options.Length==0)throw new Exception("Add or restock a product first.");
        var fields=new System.Collections.Generic.List<Field>{new Field("Product","",options),new Field("Quantity","1")};if(!stay.HasValue)fields.Add(new Field("Payment method","Cash",Modes));
        var f=Ask(stay.HasValue?"Charge drinks to room":"Walk-in drinks sale",fields.ToArray());if(f==null)return;hotel.Sale(int.Parse(f[0].Split(' ')[0]),int.Parse(f[1]),stay,stay.HasValue?"Room charge":f[2]);refresh();
    }
}
