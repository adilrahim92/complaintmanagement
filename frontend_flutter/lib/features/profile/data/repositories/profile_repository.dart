import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../auth/data/models/user_model.dart';
import '../../../auth/data/repositories/auth_repository.dart';

final profileRepositoryProvider = Provider<ProfileRepository>((ref) {
  return ProfileRepository(ref.watch(authRepositoryProvider));
});

class ProfileRepository {
  const ProfileRepository(this._authRepository);

  final AuthRepository _authRepository;

  Future<UserModel> getProfile() => _authRepository.getProfile();
}
