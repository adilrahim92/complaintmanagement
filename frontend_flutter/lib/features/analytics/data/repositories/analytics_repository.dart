import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/services/api_client.dart';
import '../models/analytics_overview_model.dart';

final analyticsRepositoryProvider = Provider<AnalyticsRepository>((ref) {
  return AnalyticsRepository(ref.watch(dioProvider));
});

class AnalyticsRepository {
  const AnalyticsRepository(this._dio);

  final Dio _dio;

  Future<AnalyticsOverviewModel> getOverview() async {
    try {
      final response = await _dio.get('/analytics/overview');
      return AnalyticsOverviewModel.fromJson(response.data['analytics'] as Map<String, dynamic>);
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }
}
