using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Security.Cryptography;
internal static class Backup {
    static readonly byte[] Magic=Encoding.ASCII.GetBytes("VINNBAK1");
    public static void Save(string database,string target,string pass){
        if(pass.Length<12)throw new ArgumentException("Use a backup passphrase of at least 12 characters.");
        string snapshot=Path.Combine(Path.GetDirectoryName(database),Guid.NewGuid()+".snapshot");string staging=target+"."+Guid.NewGuid()+".tmp";
        try{
            using(var db=new Database(database))db.Run("VACUUM INTO "+Database.Q(snapshot));
            byte[] clear=File.ReadAllBytes(snapshot),salt=RandomNumberGenerator.GetBytes(16),nonce=RandomNumberGenerator.GetBytes(12),tag=new byte[16],cipher=new byte[clear.Length];
            byte[] key=Rfc2898DeriveBytes.Pbkdf2(pass,salt,600000,HashAlgorithmName.SHA256,32);
            try{using(var aes=new AesGcm(key,16))aes.Encrypt(nonce,clear,cipher,tag,Magic);}finally{CryptographicOperations.ZeroMemory(key);CryptographicOperations.ZeroMemory(clear);}
            using(var stream=new FileStream(staging,FileMode.CreateNew,FileAccess.Write,FileShare.None)){foreach(var b in new[]{Magic,salt,nonce,tag,cipher})stream.Write(b);stream.Flush(true);}
            File.Move(staging,target);
        }finally{File.Delete(snapshot);File.Delete(staging);}
    }
    public static void Decode(string source,string pass,string output){
        byte[] b=File.ReadAllBytes(source);if(b.Length<=52||!b.Take(8).SequenceEqual(Magic))throw new IOException("Unrecognized backup format.");
        byte[] key=Rfc2898DeriveBytes.Pbkdf2(pass,b.AsSpan(8,16),600000,HashAlgorithmName.SHA256,32),clear=new byte[b.Length-52];
        try{using(var aes=new AesGcm(key,16))aes.Decrypt(b.AsSpan(24,12),b.AsSpan(52),b.AsSpan(36,16),clear,Magic);
            File.WriteAllBytes(output,clear);
        }finally{CryptographicOperations.ZeroMemory(key);CryptographicOperations.ZeroMemory(clear);}
    }
}
