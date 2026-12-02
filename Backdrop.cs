using System;
using System.Runtime.InteropServices;
using System.Windows.Interop;
using System.Windows.Media;
internal partial class Desk {
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h,int attr,ref int value,int size);
    [StructLayout(LayoutKind.Sequential)]struct Margins{public int left,right,top,bottom;}
    [DllImport("dwmapi.dll")]static extern int DwmExtendFrameIntoClientArea(IntPtr h,ref Margins margins);
    void ApplyBackdrop(){
        IntPtr h=new WindowInteropHelper(this).Handle;int dark=1,mica=2;DwmSetWindowAttribute(h,20,ref dark,4);
        if(DwmSetWindowAttribute(h,38,ref mica,4)==0){var margins=new Margins{left=-1,right=-1,top=-1,bottom=-1};DwmExtendFrameIntoClientArea(h,ref margins);var source=HwndSource.FromHwnd(h);source.CompositionTarget.BackgroundColor=Colors.Transparent;Background=Brushes.Transparent;}
    }
}
