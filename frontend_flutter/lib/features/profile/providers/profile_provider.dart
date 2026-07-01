import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../auth/data/models/user_model.dart';
import '../../auth/providers/auth_provider.dart';
import '../data/repositories/profile_repository.dart';

final profileProvider = FutureProvider<UserModel>((ref) async {
  final authState = ref.watch(authControllerProvider);
  if (authState.user != null) {
    return authState.user!;
  }
  if (authState.token == null || authState.token!.isEmpty) {
    throw Exception('Not authenticated');
  }
  return ref.watch(profileRepositoryProvider).getProfile();
});
