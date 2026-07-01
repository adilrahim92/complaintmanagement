import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/services/api_client.dart';
import '../models/feedback_model.dart';

final feedbackRepositoryProvider = Provider<FeedbackRepository>((ref) {
  return FeedbackRepository(ref.watch(dioProvider));
});

class FeedbackRepository {
  const FeedbackRepository(this._dio);

  final Dio _dio;

  Future<void> submitFeedback({
    required String complaintId,
    required int rating,
    required String comment,
  }) async {
    try {
      await _dio.post('/feedback', data: {
        'complaintId': complaintId,
        'rating': rating,
        'comment': comment,
      });
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<FeedbackModel?> getComplaintFeedback(String complaintId) async {
    try {
      final response = await _dio.get('/feedback/complaint/$complaintId');
      return FeedbackModel.fromJson(response.data['feedback'] as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }
}
