import 'package:flutter/foundation.dart'
    show kIsWeb, defaultTargetPlatform, TargetPlatform;

class AppConstants {
  static const String appName = 'IQRA University Complaints System';
  static const String universityName = 'IQRA University';
  static final String apiBaseUrl = _buildApiBaseUrl();
  static const String tokenKey = 'campuscare_token';
  static const String userKey = 'campuscare_user';

  static String _buildApiBaseUrl() {
    const envUrl = String.fromEnvironment('API_BASE_URL');
    if (envUrl.isNotEmpty) {
      return envUrl;
    }

    if (kIsWeb) {
      return 'http://127.0.0.1:5000/api';
    }

    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'http://127.0.0.1:5000/api';
    }

    return 'http://127.0.0.1:5000/api';
  }
}
