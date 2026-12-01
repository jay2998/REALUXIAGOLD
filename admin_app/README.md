# REALUXIA GOLD — Admin App

Separate admin-only Flutter app for managing property listings.
Customers never see this — it is a distinct app with its own login.

## Setup

```bash
cd admin_app
flutter pub get
flutter create . --platforms=android   # one-time, generates android/
```

Run against your backend:

```bash
flutter run --dart-define=API_BASE_URL=http://<your-PC-IP>:5002/api
flutter build apk --release --dart-define=API_BASE_URL=http://<your-PC-IP>:5002/api
```

## Features

- Email + password login (ADMIN role only — `admin@realuxia.com`)
- Property list with stats (total / available / featured)
- Add & edit listings: details, up to 6 photos, optional video, amenities
- Toggle featured, cycle status (Available → Sold → Rented), delete
