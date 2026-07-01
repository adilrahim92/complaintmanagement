import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models/app_notification_model.dart';
import '../data/repositories/notification_repository.dart';

final notificationsProvider = FutureProvider<List<AppNotificationModel>>((ref) async {
  return ref.watch(notificationRepositoryProvider).getNotifications();
});

final notificationActionProvider =
    StateNotifierProvider<NotificationActionController, AsyncValue<void>>((ref) {
  return NotificationActionController(ref);
});

class NotificationActionController extends StateNotifier<AsyncValue<void>> {
  NotificationActionController(this._ref) : super(const AsyncData(null));

  final Ref _ref;

  Future<void> markRead(String id) async {
    state = const AsyncLoading();
    try {
      await _ref.read(notificationRepositoryProvider).markRead(id);
      _ref.invalidate(notificationsProvider);
      state = const AsyncData(null);
    } catch (error, stackTrace) {
      state = AsyncError(error, stackTrace);
    }
  }

  Future<void> readAll() async {
    state = const AsyncLoading();
    try {
      await _ref.read(notificationRepositoryProvider).readAll();
      _ref.invalidate(notificationsProvider);
      state = const AsyncData(null);
    } catch (error, stackTrace) {
      state = AsyncError(error, stackTrace);
    }
  }
}
