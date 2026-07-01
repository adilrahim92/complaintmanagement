import '../../features/auth/data/models/user_model.dart';

class AppAssetUtils {
  static const String authHero = 'assets/images/students.jpg';

  static String dashboardHeroForUser(UserModel? user) {
    if (user == null) {
      return authHero;
    }

    final department = (user.departmentName ?? '').toLowerCase();

    if (user.isHod) {
      return 'assets/images/hod.jpg';
    }

    if (user.role == 'Faculty') {
      return 'assets/images/faculty.jpg';
    }

    if (department.contains('transport')) {
      return 'assets/images/bus_transport.avif';
    }

    if (department.contains('it')) {
      return 'assets/images/it.avif';
    }

    if (department.contains('library')) {
      return 'assets/images/librarian.avif';
    }

    if (department.contains('maintenance')) {
      return 'assets/images/maintainance.jpg';
    }

    if (department.contains('student affairs')) {
      return 'assets/images/students.jpg';
    }

    return authHero;
  }
}
