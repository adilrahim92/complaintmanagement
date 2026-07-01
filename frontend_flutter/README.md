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

Update `lib/core/constants/app_constants.dart` if your backend runs on a different host.

- Android emulator: `http://10.0.2.2:5000/api`
- Physical device: use your machine LAN IP

## Run

```bash
flutter run
```

## Important Notes

- No Firebase is used.
- Notifications are fetched from the backend and stored in MongoDB.
- The UI defaults to a dark modern theme.
