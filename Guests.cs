using System.Windows.Controls;
internal partial class Desk {
    void Guests(){
        var search=new TextBox{Margin=new System.Windows.Thickness(4),Padding=new System.Windows.Thickness(8),ToolTip="Search by guest name or phone"};content.Children.Add(Label("Search by name or phone",13,Sub));content.Children.Add(search);
        string select="SELECT g.id AS ID,g.name AS Guest,g.phone AS Phone,count(b.id) AS Bookings FROM guests g LEFT JOIN bookings b ON b.guest=g.id ";
        DataGrid grid=Table(select+"GROUP BY g.id ORDER BY g.name");search.TextChanged+=(s,e)=>{string term=Database.Q("%"+search.Text+"%");grid.ItemsSource=db.Run(select+" WHERE g.name LIKE "+term+" OR g.phone LIKE "+term+" GROUP BY g.id ORDER BY g.name").DefaultView;};
        Actions(Button("View guest history",()=>{int id=Selected(grid);content.Children.Clear();content.Children.Add(Label("Guest history",28,Ink));Actions(Button("Back to guests",refresh));Table("SELECT room AS Room,arrival AS Arrival,departure AS Departure,state AS Status FROM bookings WHERE guest="+id+" ORDER BY arrival DESC");}));
    }
}
