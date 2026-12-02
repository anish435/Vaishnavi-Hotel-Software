using System;
using System.IO;
using System.Security.Cryptography;
using System.Windows;
internal partial class Desk {
    bool AdminAccess(){
        string path=Path.Combine(folder,"administrator.key");
        if(!File.Exists(path)){
            var setup=Ask("Set administrator access",new Field("New administrator passphrase (12+ characters)"),new Field("Confirm passphrase"));
            if(setup==null)return false;if(setup[0].Length<12||setup[0]!=setup[1])throw new Exception("Enter matching passphrases of at least 12 characters.");
            byte[] salt=RandomNumberGenerator.GetBytes(16);
            byte[] key=Rfc2898DeriveBytes.Pbkdf2(setup[0],salt,600000,HashAlgorithmName.SHA256,32);
            File.WriteAllLines(path,new[]{Convert.ToBase64String(salt),Convert.ToBase64String(key)});return true;
        }
        var f=Ask("Administrator access",new Field("Administrator passphrase"));if(f==null)return false;
        string[] stored=File.ReadAllLines(path);byte[] hash=Rfc2898DeriveBytes.Pbkdf2(f[0],Convert.FromBase64String(stored[0]),600000,HashAlgorithmName.SHA256,32);
        if(!CryptographicOperations.FixedTimeEquals(hash,Convert.FromBase64String(stored[1])))throw new Exception("Incorrect administrator passphrase.");return true;
    }
}
