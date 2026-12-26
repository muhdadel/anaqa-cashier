# Anaqa cashier

A small point-of-sale page for Anaqa: sell, stock, daily totals, PDF receipts and WhatsApp.
Live: https://muhdadel.github.io/anaqa-cashier/

Plain HTML, CSS and JavaScript, no build step. Sales are saved on the device first, then sent to a Google Sheet through `setup/Code.gs`, so it keeps working when the signal is bad.

The live page is open: `config.js` connects everyone who opens it to the sheet, with no password. To close it, set "Cashier open" to No in the sheet's Settings tab. **No customer data belongs in this repository.**

## Connect the sheet (once)

1. Open the Google Sheet, then Extensions > Apps Script. Replace what is there with `setup/Code.gs`. In Project Settings turn on "Show appsscript.json", and replace that file with `setup/appsscript.json`. Save.
2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy, and allow access.
3. Copy the Web app link. In the cashier, press Connect, paste it and choose a password.
4. Settings > Copy the cashier link. Anyone who opens that link sells into the same sheet, with nothing to set up. The key is only in that link, so do not write it in this repository.
