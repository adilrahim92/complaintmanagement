class AppConstants {
  static const String appName = 'IQRA University Complaints System';
  static const String universityName = 'IQRA University';
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://127.0.0.1:5000/api',
  );
  static const String tokenKey = 'campuscare_token';
  static const String userKey = 'campuscare_user';
}

