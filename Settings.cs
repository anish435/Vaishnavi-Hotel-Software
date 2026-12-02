using System;
using System.Globalization;
internal partial class Desk {
    void Settings(){
        content.Children.Add(Label("Billing policy",18,Ink));
        content.Children.Add(Label("24-hour stays · "+db.One("SELECT value FROM settings WHERE key='grace'")+" minutes grace · "+db.One("SELECT value FROM settings WHERE key='tax'")+"% room GST",15,Sub));
        Actions(Button("Edit billing policy",()=>{var f=Ask("Billing policy",new Field("Grace period in minutes",db.One("SELECT value FROM settings WHERE key='grace'"),new[]{"60","90","120"}),new Field("Room GST percentage",db.One("SELECT value FROM settings WHERE key='tax'")),new Field("Invoice address and hotel GSTIN",db.One("SELECT value FROM settings WHERE key='issuer'")));if(f==null)return;decimal tax=decimal.Parse(f[1],CultureInfo.InvariantCulture);if(tax<0||tax>100)throw new Exception("Enter a percentage from 0 to 100.");db.Atomic(delegate{foreach(var pair in new[]{new[]{"grace",f[0]},new[]{"tax",tax.ToString(CultureInfo.InvariantCulture)},new[]{"issuer",f[2]}})db.Run("INSERT OR REPLACE INTO settings VALUES("+Database.Q(pair[0])+","+Database.Q(pair[1])+")");});refresh();}));
        content.Children.Add(Label("Encrypted backups",18,Ink));Actions(Button("Monthly backup setup",ConfigureBackup),Button("Back up now",()=>CreateBackup(false)),Button("Restore backup",Restore));
        content.Children.Add(Label("Data transfer",18,Ink));Actions(Button("Import guest CSV",ImportGuests),Button("Export guest CSV",ExportGuests),Button("Import inventory CSV",ImportStock));
    }
}
