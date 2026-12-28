# Insight Hub V7.2 Premium Update

Upload these six root files to the existing `v7-premium` branch: `index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`, and `README.md`.

**Keep the existing `icons/` folder in GitHub.** This update archive intentionally does not replace or remove your existing icon artwork. Upload the six files above without deleting existing repository files.

## V7.2 fixes and features
- Qibla bearing shows 16 compass direction labels and degrees. Live compass rotation works only when the browser/device supplies a valid heading sensor; GPS bearing remains available without it.
- Prayer times can be loaded by city/country or GPS coordinates through AlAdhan. GPS requires location permission and internet access.
- Home dashboard shows Bangladesh-local Gregorian date, Hijri date, and a current/next prayer countdown after today's prayer times are loaded. After Isha, tomorrow's Fajr countdown is estimated using today's Fajr time until tomorrow's timetable is refreshed.
- Daily prayer and other amal records are saved by date. Prayer checkboxes stay synchronized between Salah and Tracker.
- Weekly report summarizes the Monday–Sunday week containing the selected tracker date. Monthly report lists recorded days in the selected month and separates salah from other amal.
- Tasbih counts with the +1 button or by tapping unused space while the Tasbih page is open and the option is enabled. Interactive controls are excluded. It cannot count while the app is closed or the phone is locked.
- The service worker uses a dedicated V7.2 cache and deliberately does not delete older V6/V7 caches.

## Important limitations
- This is a Progressive Web App (PWA), not an APK.
- Actual prayer times depend on the selected calculation method; verify locally where needed.
- GPS and compass sensor behavior must be tested on the target phone/browser. Code checks cannot certify hardware sensor support.
- This package does not claim a complete Quran or Hadith database.
