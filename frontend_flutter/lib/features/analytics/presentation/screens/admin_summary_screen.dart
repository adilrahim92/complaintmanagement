import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/widgets/glass_card.dart';
import '../../providers/analytics_provider.dart';
import '../widgets/analytics_summary_card.dart';

class AdminSummaryScreen extends ConsumerWidget {
  const AdminSummaryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final analyticsAsync = ref.watch(analyticsOverviewProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Admin Analytics')),
      body: analyticsAsync.when(
        data: (analytics) => ListView(
          padding: const EdgeInsets.all(20),
          children: [
            GridView.count(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 1.7,
              children: [
                AnalyticsSummaryCard(label: 'Total', value: '${analytics.totalComplaints}'),
                AnalyticsSummaryCard(label: 'Pending', value: '${analytics.pending}'),
                AnalyticsSummaryCard(label: 'Resolved', value: '${analytics.resolved}'),
                AnalyticsSummaryCard(label: 'Avg Resolution (hrs)', value: analytics.averageResolutionHours),
              ],
            ),
            const SizedBox(height: 20),
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Category Breakdown', style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 16),
                  ...analytics.categories.map(
                    (item) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: Row(
                        children: [
                          Expanded(child: Text(item.name)),
                          Text(item.count.toString()),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => Center(child: Text(error.toString())),
      ),
    );
  }
}
