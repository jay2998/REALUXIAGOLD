# REALUXIA GOLD — Flutter Mobile App

View-only real estate app for the Pakistani market (apartments & houses,
sale & rent, major cities, Marla/Kanal units). Enquiries go to WhatsApp /
Email. Includes an **Admin** tab for dashboard access (property CRUD).

## Requirements

- Flutter SDK `>=3.3` (stable recommended)
- A running backend (`Backend/`) reachable from the device/emulator

## Setup

```bash
cd mobile_app
flutter pub get
flutter create . --platforms=android,ios   # generates platform folders (one-time)
```

Run against a local backend on the same machine:

```bash
flutter run --dart-define=API_BASE_URL=http://localhost:5002/api
```

Run on a physical device (use your PC's LAN IP, e.g. 192.168.1.10):

```bash
flutter run --dart-define=API_BASE_URL=http://192.168.1.10:5002/api
```

For a deployed backend (e.g. Render):

```bash
flutter run --dart-define=API_BASE_URL=https://your-backend.onrender.com/api
flutter build apk --release --dart-define=API_BASE_URL=https://your-backend.onrender.com/api
```

## Tabs

- **Home** — featured + latest listings, categories, cities, WhatsApp CTA
- **Search** — filters (city, type, category, beds, keyword)
- **Help** — WhatsApp / email / call contacts + FAQs
- **Admin** — email+password login (ADMIN role only) → property list,
  add/edit (photos + video), featured/status toggles, delete

## Notes

- API contract matches `Backend/` (`/api/properties`, `/api/auth/login`).
- `lib/config.dart` holds the WhatsApp number, email and city list.
- Icons: drop `realuxia-icon.png` into `assets/` and set it in
  `android/app/src/main/AndroidManifest.xml` / `ios/Runner/Assets.xcassets`.
