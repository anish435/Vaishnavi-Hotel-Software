using System;
using System.Data;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Threading;
using System.Linq;

internal partial class Desk : Window {
    internal static readonly Brush Ink=Brushes.WhiteSmoke, Sub=ColorBrush("#AAB8C8"), Panel=ColorBrush("#222B38"), Base=ColorBrush("#141A22"), Accent=ColorBrush("#A8D5FF");
    static Brush ColorBrush(string color){return new SolidColorBrush((Color)ColorConverter.ConvertFromString(color));}
    readonly string folder; Database db; Hotel hotel; readonly StackPanel content=new StackPanel();
    string page="Room board"; Action refresh; readonly TextBlock status=new TextBlock();
    static readonly string[] Modes={"Cash","UPI","Card","Bank transfer"};
    [STAThread] public static void Main(string[] args){
        if(args.Length==1 && args[0]=="--backup-due"){try{ScheduledBackup();}catch{Environment.ExitCode=1;}return;}
        if(args.Length==2 && args[0]=="--verify"){ Verification.Run(args[1]); Desk.CheckScreens(args[1]); return; }
        using(var mutex=new System.Threading.Mutex(true,"Local\\VaishnaviInnDesk",out bool first)){
            if(!first){MessageBox.Show("Vaishnavi Inn is already open.");return;}
            var app=CreateApplication();
            app.DispatcherUnhandledException+=(s,e)=>{MessageBox.Show(e.Exception.Message,"Vaishnavi Inn");e.Handled=true;};
            var desk=new Desk();app.Run(desk);
        }
    }
    static Application CreateApplication(){
#pragma warning disable WPF0001 // Opt into the .NET 10 Fluent dark theme.
        var app=new Application{ThemeMode=ThemeMode.Dark};
#pragma warning restore WPF0001
        app.Resources.MergedDictionaries.Add(new ResourceDictionary{Source=new Uri("/VaishnaviInn;component/DeskStyles.xaml",UriKind.Relative)});
        return app;
    }
    internal Desk(string dataFolder=null){
        folder=dataFolder??Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VaishnaviInn");
        Directory.CreateDirectory(folder);OpenDatabase();Title="Vaishnavi Inn";Width=1230;Height=820;MinWidth=800;MinHeight=560;Background=Base;Foreground=Ink;FontFamily=new FontFamily("Segoe UI");FontSize=14;
        var layout=new DockPanel();Content=layout;var nav=new StackPanel{Width=196,Background=ColorBrush("#E51C2531")};DockPanel.SetDock(nav,Dock.Left);layout.Children.Add(nav);
        nav.Children.Add(Label("Vaishnavi Inn",23,Ink));nav.Children.Add(Label("FRONT DESK",11,Sub));
        foreach(var name in new[]{"Room board","Reservations","Guests","Payments","Invoices","Drinks & stock","Reports","Data & settings"}){
            string target=name;nav.Children.Add(Button(target,()=>ShowPage(target)));
        }
        status.Foreground=Sub;status.Margin=new Thickness(24,8,24,12);DockPanel.SetDock(status,Dock.Bottom);layout.Children.Add(status);
        content.Margin=new Thickness(20,12,20,20);layout.Children.Add(new ScrollViewer{Content=content,VerticalScrollBarVisibility=ScrollBarVisibility.Auto});
        Loaded+=(s,e)=>{ApplyBackdrop();ShowPage(page);CheckMonthly();};
        var timer=new DispatcherTimer{Interval=TimeSpan.FromMinutes(15)};timer.Tick+=(s,e)=>CheckMonthly();timer.Start();Closed+=(s,e)=>{timer.Stop();db.Dispose();};
    }
    void OpenDatabase(){db=new Database(Path.Combine(folder,"hotel.db"));db.Initialize();hotel=new Hotel(db);}
    static TextBlock Label(string s,double size,Brush brush){return new TextBlock{Text=s,FontSize=size,Foreground=brush,Margin=new Thickness(9,8,9,6),TextWrapping=TextWrapping.Wrap};}
    static Button Button(string s,Action action){var b=new Button{Content=s,Background=Panel,Foreground=Ink,BorderBrush=ColorBrush("#39485B"),Padding=new Thickness(12,7,12,7),Margin=new Thickness(4),HorizontalContentAlignment=HorizontalAlignment.Left};b.Click+=(o,e)=>Guard(action);return b;}
    static void Guard(Action a){try{a();}catch(Exception ex){MessageBox.Show(ex.Message,"Vaishnavi Inn",MessageBoxButton.OK,MessageBoxImage.Information);}}
    void ShowPage(string name){if(name=="Data & settings" && page!=name && !AdminAccess())return;page=name;content.Children.Clear();content.Children.Add(Label(name,30,Ink));refresh=()=>ShowPage(page);
        switch(name){case "Room board":Rooms();break;case "Reservations":Reservations();break;case "Guests":Guests();break;case "Payments":Payments();break;case "Invoices":Invoices();break;case "Drinks & stock":Products();break;case "Reports":Reports();break;default:Settings();break;}
    }
    void Actions(params Button[] buttons){var bar=new WrapPanel();foreach(var b in buttons)bar.Children.Add(b);content.Children.Add(bar);}
    DataGrid Table(string sql){
        var grid=new DataGrid{ItemsSource=db.Run(sql).DefaultView,IsReadOnly=true,AutoGenerateColumns=true,CanUserAddRows=false,Background=Base,RowBackground=Panel,AlternatingRowBackground=ColorBrush("#293441"),Foreground=Ink,GridLinesVisibility=DataGridGridLinesVisibility.None,HeadersVisibility=DataGridHeadersVisibility.Column,SelectionMode=DataGridSelectionMode.Single,Margin=new Thickness(4,12,4,4),MaxHeight=540,MinHeight=100,RowHeight=34};
        var style=new Style(typeof(System.Windows.Controls.Primitives.DataGridColumnHeader));style.Setters.Add(new Setter(Control.BackgroundProperty,Base));style.Setters.Add(new Setter(Control.ForegroundProperty,Accent));style.Setters.Add(new Setter(Control.PaddingProperty,new Thickness(8)));grid.ColumnHeaderStyle=style;
        content.Children.Add(grid);return grid;
    }
    static int Selected(DataGrid g){var row=g.SelectedItem as DataRowView;if(row==null)throw new Exception("Select a row first.");return int.Parse(row[0].ToString());}
}
