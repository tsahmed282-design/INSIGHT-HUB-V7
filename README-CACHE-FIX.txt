INSIGHT HUB V7 — SERVICE WORKER CACHE FIX

Why this update is needed:
The updated app.js is present in the v7-premium branch, but the existing service worker used the old cache name and searched all caches. That can keep serving the older app.js.

What to upload:
1. Extract this ZIP.
2. Upload ONLY the sw.js file to the root of the v7-premium branch.
3. Replace the existing sw.js.
4. Do not delete or replace app data, local storage, icons, or other project files.

This update changes the cache version and makes the service worker read assets only from the new cache.
After committing, allow a short time for GitHub Pages and the browser's service-worker update check.
