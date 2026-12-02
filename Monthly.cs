using System;
using System.IO;
using System.Text;
using System.Threading.Tasks;
using System.Security.Cryptography;
using Microsoft.Win32;
internal partial class Desk {
    bool busy;
    string ConfigPath{get{return Path.Combine(folder,"backup.config");}}
    string[] Config(){return Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(ConfigPath),null,DataProtectionScope.CurrentUser)).Split('\n');}
    void ConfigureBackup(){
        var picker=new OpenFolderDialog{Title="Choose the monthly backup folder"};if(picker.ShowDialog()!=true)return;
        var f=Ask("Protect backups",new Field("Recovery passphrase (12+ characters)"),new Field("Confirm passphrase"));if(f==null)return;
        if(f[0].Length<12||f[0]!=f[1])throw new Exception("Enter matching passphrases of at least 12 characters.");
        string temp=ConfigPath+".new";File.WriteAllBytes(temp,ProtectedData.Protect(Encoding.UTF8.GetBytes(picker.FolderName+"\n"+f[0]),null,DataProtectionScope.CurrentUser));File.Move(temp,ConfigPath,true);CheckMonthly();RegisterMonthlyTask();
    }
    void CheckMonthly(){if(!File.Exists(ConfigPath)){status.Text="Monthly backups · choose a destination in Data & settings";return;}CreateBackup(true);}
    async void CreateBackup(bool monthly){
        if(busy)return;
        try{if(!File.Exists(ConfigPath)){ConfigureBackup();return;}var config=Config();var now=DateTime.Now;
            string path=Path.Combine(config[0],"Vaishnavi-"+(monthly?now.ToString("yyyy-MM"):now.ToString("yyyy-MM-dd-HHmmssfff"))+".vibackup");
            if(monthly&&File.Exists(path)){status.Text="Monthly backup saved · "+Path.GetFileName(path);return;}
            busy=true;status.Text="Saving encrypted backup…";await Task.Run(()=>Backup.Save(Path.Combine(folder,"hotel.db"),path,config[1]));status.Text="Backup saved · "+path;
        }catch(Exception ex){status.Text="Backup needs attention · "+ex.Message;}finally{busy=false;}
    }
    void Restore(){
        if(busy)throw new Exception("Wait for the current backup to finish.");
        var pick=new OpenFileDialog{Filter="Vaishnavi backup|*.vibackup"};if(pick.ShowDialog()!=true)return;
        var f=Ask("Restore hotel records",new Field("Backup passphrase"));if(f==null)return;
        string tmp=Path.Combine(folder,Guid.NewGuid()+".restore");
        try{Backup.Decode(pick.FileName,f[0],tmp);using(var check=new Database(tmp)){if(check.One("PRAGMA integrity_check")!="ok"||check.One("SELECT count(*) FROM rooms")!="20")throw new Exception("Backup validation failed.");check.Run("SELECT bookings.id,invoices.id FROM bookings,invoices LIMIT 0");}
            if(!Confirm("Replace current records with this backup? An encrypted copy of the current records will be saved first."))return;
            string file=Path.Combine(folder,"hotel.db");Backup.Save(file,Path.Combine(folder,"Before-restore-"+Guid.NewGuid()+".vibackup"),f[0]);db.Dispose();try{File.Replace(tmp,file,null);}finally{OpenDatabase();}refresh();
        }finally{File.Delete(tmp);}
    }
}
