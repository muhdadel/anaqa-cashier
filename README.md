# Anaqa cashier

A small point-of-sale page for Anaqa: sell, stock, daily totals, PDF receipts and WhatsApp.
Live: https://muhdadel.github.io/anaqa-cashier/

Plain HTML, CSS and JavaScript, no build step. Sales are saved on the device first, then sent to a Google Sheet through `setup/Code.gs`, so it keeps working when the signal is bad.

**No customer data, link to the sheet or password belongs in this repository.** Each device keeps its own connection.

## Connect the sheet (once)

1. Open the Google Sheet, then Extensions > Apps Script. Replace what is there with `setup/Code.gs`. In Project Settings turn on "Show appsscript.json", and replace that file with `setup/appsscript.json`. Save.
2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy, and allow access.
3. Copy the Web app link. In the cashier, press Connect, paste it and choose a password.
4. For another device: Settings > Copy a link for another phone or PC.
