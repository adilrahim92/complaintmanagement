# CampusCare Flutter App

Flutter mobile client for the CampusCare University Complaint Management System.

## Stack

- Flutter
- Riverpod
- Dio
- GoRouter
- SharedPreferences

## Features

- JWT login and registration
- Complaint submission with optional image picker
- Role-aware dashboard
- My complaints list and complaint detail timeline
- In-app notifications from MongoDB-backed APIs
- Feedback submission after complaint resolution
- Profile screen with logout
- Admin and HOD analytics summary screens

## Setup

```bash
cd frontend_flutter
flutter pub get
```

## API Base URL

The app defaults to `http://127.0.0.1:5000/api`.

- Web/desktop: this points to the backend running on your laptop.
- Physical Android over USB: run through the USB script so `adb reverse` maps the phone's localhost to the laptop backend.
- Custom host: pass `--dart-define API_BASE_URL=http://host:5000/api`.

## Run On A USB Android Device

```bash
cd frontend_flutter
.\run_usb.ps1
```

The USB script checks local MongoDB on `127.0.0.1:27017`, starts the Node backend on `127.0.0.1:5000` if needed, applies `adb reverse tcp:5000 tcp:5000` to connected Android devices, and then runs Flutter. This flow does not need phone Wi-Fi or internet.

## Important Notes

- No Firebase is used.
- Notifications are fetched from the backend and stored in MongoDB.
- The UI defaults to a dark modern theme.
