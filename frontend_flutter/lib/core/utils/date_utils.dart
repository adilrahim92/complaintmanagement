import 'package:intl/intl.dart';

class AppDateUtils {
  static String formatDateTime(DateTime? value) {
    if (value == null) return '--';
    return DateFormat('dd MMM yyyy, hh:mm a').format(value);
  }
}
