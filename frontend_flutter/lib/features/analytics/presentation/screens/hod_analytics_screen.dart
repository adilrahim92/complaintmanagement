import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../providers/analytics_provider.dart';
import '../widgets/analytics_summary_card.dart';

class HodAnalyticsScreen extends ConsumerWidget {
  const HodAnalyticsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final analyticsAsync = ref.watch(analyticsOverviewProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Department Performance')),
      body: analyticsAsync.when(
        data: (analytics) => ListView(
          padding: const EdgeInsets.all(20),
          children: [
            AnalyticsSummaryCard(label: 'Department Complaints', value: '${analytics.totalComplaints}'),
            const SizedBox(height: 12),
            AnalyticsSummaryCard(label: 'In Progress', value: '${analytics.inProgress}'),
            const SizedBox(height: 12),
            AnalyticsSummaryCard(label: 'Resolved', value: '${analytics.resolved + analytics.closed}'),
            const SizedBox(height: 12),
            AnalyticsSummaryCard(label: 'Avg Resolution (hrs)', value: analytics.averageResolutionHours),
          ],
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => Center(child: Text(error.toString())),
      ),
    );
  }
}
