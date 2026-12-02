using System;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
internal partial class Desk {
    internal static void CheckScreens(string output){
        var app=CreateApplication();
        var window=new Desk(Path.Combine(output,"screen-test"));try{
            foreach(string name in new[]{"Reservations","Guests","Payments","Invoices","Drinks & stock","Reports","Room board"})window.ShowPage(name);
            var panel=(FrameworkElement)window.Content;panel.Measure(new Size(1230,820));panel.Arrange(new Rect(0,0,1230,820));panel.UpdateLayout();
            var image=new RenderTargetBitmap(1230,820,96,96,PixelFormats.Pbgra32);image.Render(panel);
            var encoder=new PngBitmapEncoder();encoder.Frames.Add(BitmapFrame.Create(image));using(var file=File.Create(Path.Combine(output,"room-board.png")))encoder.Save(file);
            File.AppendAllText(Path.Combine(output,"verification.txt"),Environment.NewLine+"PASS: seven reception screens and room-board rendering.");
        }finally{window.db.Dispose();window.Close();app.Shutdown();}
    }
}
