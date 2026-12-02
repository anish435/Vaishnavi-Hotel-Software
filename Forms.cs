using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Controls;
using System.Linq;
internal partial class Desk {
    class Field{public string Name,Value; public string[] Choices;public Field(string name,string value="",string[] choices=null){Name=name;Value=value;Choices=choices;}}
    string[] Ask(string title,params Field[] fields){
        var win=new Window{Title=title,Owner=this,WindowStartupLocation=WindowStartupLocation.CenterOwner,Width=460,SizeToContent=SizeToContent.Height,MaxHeight=700,Background=Base,Foreground=Ink,ResizeMode=ResizeMode.CanResize};
        var p=new StackPanel{Margin=new Thickness(18)};win.Content=new ScrollViewer{Content=p,VerticalScrollBarVisibility=ScrollBarVisibility.Auto};p.Children.Add(Label(title,22,Ink));
        var reads=new List<Func<string>>();
        foreach(var f in fields){p.Children.Add(Label(f.Name,13,Sub));
            if(f.Choices!=null){var box=new ComboBox{ItemsSource=f.Choices,SelectedItem=f.Value,Padding=new Thickness(7)};if(box.SelectedIndex<0)box.SelectedIndex=0;p.Children.Add(box);reads.Add(()=>box.SelectedItem==null?"":box.SelectedItem.ToString());}
            else if(f.Name.IndexOf("passphrase",StringComparison.OrdinalIgnoreCase)>=0){var box=new PasswordBox{Padding=new Thickness(7)};p.Children.Add(box);reads.Add(()=>box.Password);}
            else{var box=new TextBox{Text=f.Value,Background=Panel,Foreground=Ink,CaretBrush=Ink,Padding=new Thickness(7)};p.Children.Add(box);reads.Add(()=>box.Text.Trim());}
        }
        var buttons=new WrapPanel();buttons.Children.Add(Button("Confirm",()=>win.DialogResult=true));buttons.Children.Add(Button("Cancel",()=>win.DialogResult=false));p.Children.Add(buttons);
        return win.ShowDialog()==true?reads.Select(r=>r()).ToArray():null;
    }
    static bool Confirm(string text){return MessageBox.Show(text,"Vaishnavi Inn",MessageBoxButton.YesNo,MessageBoxImage.Question)==MessageBoxResult.Yes;}
}
