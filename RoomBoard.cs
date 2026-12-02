using System;
using System.Data;
using System.Windows;
using System.Windows.Controls;
internal partial class Desk {
    void Rooms(){
        Actions(Button("New reservation",()=>NewBooking(101,true)));
        for(int floor=1;floor<=4;floor++){
            content.Children.Add(Label("Floor "+floor,16,Sub));var grid=new System.Windows.Controls.Primitives.UniformGrid{Columns=5};content.Children.Add(grid);
            foreach(DataRow row in db.Run("SELECT r.num,r.category,r.state,b.id,g.name FROM rooms r LEFT JOIN bookings b ON b.room=r.num AND b.state='Occupied' LEFT JOIN guests g ON g.id=b.guest WHERE r.num/100="+floor+" ORDER BY r.num").Rows){
                int room=int.Parse(row[0].ToString());string stay=row[3].ToString();string state=stay==""?row[2].ToString():"Occupied";var b=Button("",()=>RoomAction(room,stay,state));var card=new StackPanel();card.Children.Add(Label(room.ToString(),22,Ink));card.Children.Add(Label(row[1].ToString(),12,Sub));card.Children.Add(Label(state,13,state=="Available"?ColorBrush("#94DDC1"):Accent));if(stay!="")card.Children.Add(Label(row[4].ToString(),12,Ink));b.Content=card;grid.Children.Add(b);
            }
        }
    }
    void RoomAction(int room,string stay,string state){
        if(stay!=""){var f=Ask("Room "+room,new Field("Action","",new[]{"Checkout","Record advance","Post drinks"}));if(f==null)return;int id=int.Parse(stay);if(f[0]=="Checkout")CloseStay(id);else if(f[0]=="Record advance")Advance(id);else Sell(id);return;}
        var a=Ask("Room "+room,new Field("Action","",state=="Available"?new[]{"Check in","Reserve","Mark cleaning","Mark maintenance"}:new[]{"Mark available"}));
        if(a==null)return;if(a[0]=="Check in"||a[0]=="Reserve")NewBooking(room,a[0]=="Reserve");else{string next=a[0]=="Mark available"?"Available":a[0]=="Mark cleaning"?"Cleaning":"Maintenance";db.Run("UPDATE rooms SET state="+Database.Q(next)+" WHERE num="+room);refresh();}
    }
}
