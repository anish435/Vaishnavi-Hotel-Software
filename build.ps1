param([string]$Dotnet = "dotnet", [string]$WixTools = "")
$ErrorActionPreference = "Stop"
$out = Join-Path $PSScriptRoot "publish"
& $Dotnet publish (Join-Path $PSScriptRoot "VaishnaviInn.csproj") -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o $out
if ($LASTEXITCODE) { throw "Application publish failed." }
if ($WixTools) {
    $exe = Join-Path $out "VaishnaviInn.exe"
    $object = Join-Path $out "Setup.wixobj"
    & (Join-Path $WixTools "candle.exe") "-dAppExe=$exe" -out $object (Join-Path $PSScriptRoot "Setup.wxs")
    if ($LASTEXITCODE) { throw "Installer compile failed." }
    & (Join-Path $WixTools "light.exe") -sval -out (Join-Path $out "VaishnaviInn-Setup.msi") $object
    if ($LASTEXITCODE) { throw "Installer link failed." }
}
