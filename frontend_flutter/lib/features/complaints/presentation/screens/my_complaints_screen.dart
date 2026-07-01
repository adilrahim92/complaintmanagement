import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/custom_button.dart';
import '../../../../core/widgets/empty_state.dart';
import '../../../../core/widgets/loading_list_shimmer.dart';
import '../../../auth/providers/auth_provider.dart';
import '../../providers/complaint_provider.dart';
import '../widgets/complaint_card.dart';

class MyComplaintsScreen extends ConsumerWidget {
  const MyComplaintsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final complaintsAsync = ref.watch(departmentComplaintsProvider);
    final actionState = ref.watch(complaintActionProvider);
    final user = ref.watch(authControllerProvider).user;
    final canReviewRequests =
        (user?.isHod ?? false) || (user?.isAdmin ?? false);

    return Scaffold(
      appBar: AppBar(title: const Text('My Complaints')),
      body: RefreshIndicator(
        onRefresh: () async => ref.invalidate(departmentComplaintsProvider),
        child: complaintsAsync.when(
          data: (complaints) => complaints.isEmpty
              ? ListView(
                  children: [
                    SizedBox(height: 120),
                    EmptyState(
                      title: 'No complaints found',
                      message: user?.isAdmin ?? false
                          ? 'All campus complaints will appear here.'
                          : user?.isDepartmentRole ?? false
                              ? 'Complaints assigned to your department will appear here.'
                              : 'This screen is only for department/admin complaint inbox.',
                    ),
                  ],
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(20),
                  itemBuilder: (context, index) {
                    final complaint = complaints[index];
                    final canRequestResolve =
                        (user?.isDepartmentRole ?? false) &&
                            !complaint.canSubmitFeedback &&
                            !complaint.hasPendingResolutionRequest;
                    final canApproveResolve = canReviewRequests &&
                        complaint.hasPendingResolutionRequest;

                    return Column(
                      children: [
                        ComplaintCard(
                          complaint: complaint,
                          onTap: () =>
                              context.push('/complaints/${complaint.id}'),
                        ),
                        if (complaint.hasPendingResolutionRequest)
                          Padding(
                            padding: const EdgeInsets.only(top: 10),
                            child: Align(
                              alignment: Alignment.centerLeft,
                              child: Chip(
                                label:
                                    const Text('Resolution Pending Approval'),
                                avatar: const Icon(Icons.hourglass_top_rounded,
                                    size: 18),
                                backgroundColor:
                                    AppTheme.warning.withOpacity(0.16),
                              ),
                            ),
                          ),
                        if (canRequestResolve || canApproveResolve) ...[
                          const SizedBox(height: 10),
                          Row(
                            children: [
                              Expanded(
                                child: CustomButton(
                                  label: canApproveResolve
                                      ? 'Approve Resolve'
                                      : 'Resolve Request',
                                  onPressed: actionState.isLoading
                                      ? null
                                      : () async {
                                          final success = canApproveResolve
                                              ? await ref
                                                  .read(complaintActionProvider
                                                      .notifier)
                                                  .approveResolve(
                                                    complaintId: complaint.id,
                                                    message: user?.isAdmin ??
                                                            false
                                                        ? 'Approved by admin from My Complaints.'
                                                        : 'Approved by HOD from My Complaints.',
                                                  )
                                              : await ref
                                                  .read(complaintActionProvider
                                                      .notifier)
                                                  .requestResolve(
                                                    complaintId: complaint.id,
                                                    message:
                                                        'Requesting admin/HOD approval to resolve this complaint.',
                                                  );

                                          if (context.mounted) {
                                            ScaffoldMessenger.of(context)
                                                .showSnackBar(
                                              SnackBar(
                                                content: Text(
                                                  success
                                                      ? (canApproveResolve
                                                          ? 'Resolution approved.'
                                                          : 'Resolve request sent.')
                                                      : ref
                                                          .read(
                                                              complaintActionProvider)
                                                          .error
                                                          .toString(),
                                                ),
                                              ),
                                            );
                                          }
                                        },
                                  isLoading: actionState.isLoading,
                                  icon: canApproveResolve
                                      ? Icons.verified_rounded
                                      : Icons.mail_lock_rounded,
                                ),
                              ),
                            ],
                          ),
                        ],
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
                title: 'Failed to load complaints',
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
