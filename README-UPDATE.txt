INSIGHT HUB — QIBLA + TASBIH UPDATE

This ZIP contains the updated app.js only.

Included changes:
- Premium 16-direction Qibla compass screen, with all 16 Bengali direction names listed.
- GPS-based Qibla bearing, Kaaba distance, coordinates and GPS accuracy.
- Absolute compass permission where supported; no false heading from non-absolute alpha data.
- Clear fallback status when the device/browser does not provide a compass heading.
- Tap on unused space inside the active Tasbih page increments the selected dhikr. Controls are excluded to prevent accidental increments.

Install: Extract app.js and replace the existing root app.js in the v7-premium GitHub branch. Keep all other files and icons unchanged.

Note: Compass sensor and GPS behavior must still be tested on the actual phone over HTTPS. This ZIP does not include index.html, style.css, manifest.json, sw.js or icons.
