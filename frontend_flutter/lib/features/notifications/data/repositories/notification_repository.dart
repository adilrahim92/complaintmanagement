import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/services/api_client.dart';
import '../models/app_notification_model.dart';

final notificationRepositoryProvider = Provider<NotificationRepository>((ref) {
  return NotificationRepository(ref.watch(dioProvider));
});

class NotificationRepository {
  const NotificationRepository(this._dio);

  final Dio _dio;

  Future<List<AppNotificationModel>> getNotifications() async {
    try {
      final response = await _dio.get('/notifications');
      final notifications = response.data['notifications'] as List<dynamic>? ?? [];
      return notifications
          .map((item) => AppNotificationModel.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<void> markRead(String id) async {
    try {
      await _dio.patch('/notifications/$id/read');
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<void> readAll() async {
    try {
      await _dio.patch('/notifications/read-all');
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }
}
