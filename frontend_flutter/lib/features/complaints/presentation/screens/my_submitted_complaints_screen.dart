import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/empty_state.dart';
import '../../../../core/widgets/loading_list_shimmer.dart';
import '../../providers/complaint_provider.dart';
import '../widgets/complaint_card.dart';

class MySubmittedComplaintsScreen extends ConsumerWidget {
  const MySubmittedComplaintsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final complaintsAsync = ref.watch(submittedComplaintsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('My Submitted Complaints')),
      body: RefreshIndicator(
        onRefresh: () async => ref.invalidate(submittedComplaintsProvider),
        child: complaintsAsync.when(
          data: (complaints) => complaints.isEmpty
              ?  ListView(
                  children: [
                    SizedBox(height: 120),
                    EmptyState(
                      title: 'No submitted complaints',
                      message: 'Complaints you submit to other departments will appear here.',
                    ),
                  ],
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(20),
                  itemBuilder: (context, index) {
                    final complaint = complaints[index];
                    return Column(
                      children: [
                        ComplaintCard(
                          complaint: complaint,
                          onTap: () => context.push('/complaints/${complaint.id}'),
                        ),
                        if (complaint.hasPendingResolutionRequest)
                          Padding(
                            padding: const EdgeInsets.only(top: 10),
                            child: Align(
                              alignment: Alignment.centerLeft,
                              child: Chip(
                                label: const Text('Resolution Pending Approval'),
                                avatar: const Icon(Icons.approval_rounded, size: 18),
                                backgroundColor: AppTheme.secondaryAccent.withOpacity(0.18),
                              ),
                            ),
                          ),
                      ],
                    );
                  },
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemCount: complaints.length,
                ),
          loading: () => const Padding(
            padding: EdgeInsets.all(20),
            child: LoadingListShimmer(),
          ),
          error: (error, _) => ListView(
            padding: const EdgeInsets.all(20),
            children: [
              EmptyState(
                title: 'Failed to load submitted complaints',
                message: error.toString(),
                icon: Icons.error_outline_rounded,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
