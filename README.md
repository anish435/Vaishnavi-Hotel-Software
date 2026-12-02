# Vaishnavi Inn

Windows 11 x64 reception software for a single PC. The app uses WPF on .NET 10, the SQLite engine included with Windows, and a local database under `%LOCALAPPDATA%\VaishnaviInn`. The installer includes the application runtime.

## Reception

Select a room on the board to check a guest in, reserve it, or change its cleaning or maintenance status. Select an occupied room to post drinks, record an advance, or review checkout. Reservations carry advance payments through check-in. The invoice is saved before printing and can be reprinted from Invoices. The drinks screen supports restocking and walk-in sales. Reports summarize collections and drinks sales.

## Setup

Open Data & settings on first use to create the administrator passphrase. Set the hotel invoice details, room GST and grace period before entering live stays. The initial policy uses 24-hour billing, a 120-minute grace period and 5% GST on room rent. The grace period can be 60, 90 or 120 minutes. A booking keeps the rate, tax and grace settings in effect when it was created. Hotel dates use the workstation's local time. Configure Windows for India time.

## Backup and import

Choose an off-PC folder and a recovery passphrase under Monthly backup setup. Keep that passphrase available to the hotel owner. Windows protects the saved backup configuration for the current Windows user. The application creates an encrypted backup for the current month, checks again while open, and registers a per-user monthly task for the first day of the month. The task requires the user to be logged in and the destination to be available. The app retries missed backups when open. Back up now creates an additional dated copy.

Restore accepts an encrypted hotel backup and its recovery passphrase. Before replacement, it saves the current database as a separate encrypted backup. Guest CSV files use the header `Name,Phone`. Inventory CSV files use `Name,Price,Stock`, with prices in rupees. Inventory imports add new products. Invalid batches roll back. CSV exports contain readable guest information.

## Developer build

Use the .NET 10 SDK on Windows. Run `./build.ps1` to publish a self-contained x64 executable. Pass `-WixTools` pointing to WiX 3.14 binaries to additionally build the MSI. The reception PC only needs the published app. For isolated checks run `VaishnaviInn.exe --verify <temporary-folder>`. The check writes its result and a room-board rendering there.

