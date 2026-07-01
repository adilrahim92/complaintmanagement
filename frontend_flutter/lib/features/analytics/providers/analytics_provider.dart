import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models/analytics_overview_model.dart';
import '../data/repositories/analytics_repository.dart';

final analyticsOverviewProvider = FutureProvider<AnalyticsOverviewModel>((ref) async {
  return ref.watch(analyticsRepositoryProvider).getOverview();
});
