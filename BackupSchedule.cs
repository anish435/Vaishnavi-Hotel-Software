using System;
using System.IO;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
internal partial class Desk {
    static void RegisterMonthlyTask(){
        dynamic service=Activator.CreateInstance(Type.GetTypeFromProgID("Schedule.Service",true));service.Connect();
        dynamic task=service.NewTask(0);task.RegistrationInfo.Description="Create the monthly encrypted Vaishnavi Inn backup.";
        string user=WindowsIdentity.GetCurrent().Name;task.Principal.UserId=user;task.Principal.LogonType=3;
        task.Settings.StartWhenAvailable=true;task.Settings.DisallowStartIfOnBatteries=false;task.Settings.StopIfGoingOnBatteries=false;
        dynamic trigger=task.Triggers.Create(4);trigger.StartBoundary=DateTime.Today.AddHours(10).ToString("yyyy-MM-ddTHH:mm:ss");trigger.DaysOfMonth=1;trigger.MonthsOfYear=4095;
        dynamic action=task.Actions.Create(0);action.Path=Environment.ProcessPath;action.Arguments="--backup-due";
        service.GetFolder("\\").RegisterTaskDefinition("Vaishnavi Inn monthly backup",task,6,user,null,3,null);
    }
    internal static void ScheduledBackup(){
        string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VaishnaviInn");
        string configFile=Path.Combine(root,"backup.config");if(!File.Exists(configFile))return;
        string[] config=Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(configFile),null,DataProtectionScope.CurrentUser)).Split('\n');
        string target=Path.Combine(config[0],"Vaishnavi-"+DateTime.Now.ToString("yyyy-MM")+".vibackup");
        if(!File.Exists(target))Backup.Save(Path.Combine(root,"hotel.db"),target,config[1]);
    }
}
