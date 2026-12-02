internal partial class Desk {
    void Reports(){
        content.Children.Add(Label("Daily collections by payment method",18,Ink));
        Table("SELECT day AS Day,mode AS Method,printf('%.2f',sum(amount)/100.0) AS Rupees FROM (SELECT date(created,'localtime') AS day,mode,amount FROM payments UNION ALL SELECT date(created,'localtime'),mode,amount FROM sales WHERE booking IS NULL) GROUP BY day,mode ORDER BY day DESC");
        content.Children.Add(Label("Drinks sales",18,Ink));Table("SELECT item AS Product,sum(qty) AS Units,printf('%.2f',sum(amount)/100.0) AS Rupees FROM sales GROUP BY item ORDER BY sum(amount) DESC");
    }
}
