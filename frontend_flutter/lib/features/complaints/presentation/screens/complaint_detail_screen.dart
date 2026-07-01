import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/constants/app_constants.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/date_utils.dart';
import '../../../../core/widgets/custom_button.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../auth/providers/auth_provider.dart';
import '../../data/models/complaint_model.dart';
import '../../providers/complaint_provider.dart';
import '../widgets/timeline_tile.dart';

class ComplaintDetailScreen extends ConsumerWidget {
  const ComplaintDetailScreen({
    super.key,
    required this.complaintId,
  });

  final String complaintId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final complaintAsync = ref.watch(complaintDetailsProvider(complaintId));
    final actionState = ref.watch(complaintActionProvider);
    final user = ref.watch(authControllerProvider).user;
    final canReviewRequests = (user?.isHod ?? false) || (user?.isAdmin ?? false);

    return Scaffold(
      appBar: AppBar(title: const Text('Complaint Details')),
      body: complaintAsync.when(
        data: (complaint) {
          final imageBase = AppConstants.apiBaseUrl.replaceFirst('/api', '');
          final isComplaintOwner = complaint.user?.id == user?.id;
          final canRequestResolve = (user?.isDepartmentRole ?? false) &&
              !complaint.canSubmitFeedback &&
              !complaint.hasPendingResolutionRequest;
          final canApproveResolve = canReviewRequests && complaint.hasPendingResolutionRequest;
          return ListView(
            padding: const EdgeInsets.all(20),
            children: [
              GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(complaint.title, style: Theme.of(context).textTheme.headlineSmall),
                    const SizedBox(height: 10),
                    Text(complaint.description),
                    const SizedBox(height: 16),
                    Wrap(
                      spacing: 12,
                      runSpacing: 12,
                      children: [
                        _InfoChip(label: 'Status', value: complaint.status),
                        _InfoChip(label: 'Priority', value: complaint.priority),
                        _InfoChip(label: 'Category', value: complaint.category),
                        _InfoChip(label: 'Department', value: complaint.department?.name ?? 'Unassigned'),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Text('Location: ${complaint.location}'),
                    const SizedBox(height: 8),
                    Text('Created: ${AppDateUtils.formatDateTime(complaint.createdAt)}'),
                    if (complaint.resolutionRequest != null &&
                        complaint.resolutionRequest!.status != 'None') ...[
                      const SizedBox(height: 16),
                      _RequestStatusCard(request: complaint.resolutionRequest!),
                    ],
                    if (complaint.imageUrl.isNotEmpty) ...[
                      const SizedBox(height: 20),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(18),
                        child: CachedNetworkImage(
                          imageUrl: '$imageBase${complaint.imageUrl}',
                          height: 220,
                          width: double.infinity,
                          fit: BoxFit.cover,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (canRequestResolve || canApproveResolve) ...[
                const SizedBox(height: 20),
                CustomButton(
                  label: canApproveResolve ? 'Approve Resolve' : 'Send Resolve Request',
                  onPressed: actionState.isLoading
                      ? null
                      : () async {
                          final success = canApproveResolve
                              ? await ref.read(complaintActionProvider.notifier).approveResolve(
                                    complaintId: complaint.id,
                                    message: user?.isAdmin ?? false
                                        ? 'Approved by admin from complaint detail.'
                                        : 'Approved by HOD from complaint detail.',
                                  )
                              : await ref.read(complaintActionProvider.notifier).requestResolve(
                                    complaintId: complaint.id,
                                    message: 'Requesting admin/HOD approval to resolve this complaint.',
                                  );

                          if (context.mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(
                                  success
                                      ? (canApproveResolve
                                          ? 'Complaint resolved after HOD/Admin approval.'
                                          : 'Resolve request sent to HOD and admin.')
                                      : ref.read(complaintActionProvider).error.toString(),
                                ),
                              ),
                            );
                          }
                        },
                  isLoading: actionState.isLoading,
                  icon: canApproveResolve ? Icons.verified_rounded : Icons.mail_lock_rounded,
                ),
              ],
              const SizedBox(height: 20),
              GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Complaint Timeline', style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 16),
                    ...List.generate(
                      complaint.updates.length,
                      (index) => ComplaintTimelineTile(
                        update: complaint.updates[index],
                        isLast: index == complaint.updates.length - 1,
                      ),
                    ),
                  ],
                ),
              ),
              if (complaint.canSubmitFeedback && isComplaintOwner) ...[
                const SizedBox(height: 20),
                FilledButton.icon(
                  onPressed: () => context.push('/feedback/${complaint.id}'),
                  icon: const Icon(Icons.rate_review_outlined),
                  label: const Text('Submit Feedback'),
                ),
              ],
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => Center(child: Text(error.toString())),
      ),
    );
  }
}

class _RequestStatusCard extends StatelessWidget {
  const _RequestStatusCard({required this.request});

  final ResolutionRequestModel request;

  @override
  Widget build(BuildContext context) {
    Color color;
    switch (request.status) {
      case 'Approved':
        color = const Color(0xFF36D399);
        break;
      case 'Rejected':
        color = const Color(0xFFF87171);
        break;
      default:
        color = AppTheme.secondaryAccent;
    }

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: color.withOpacity(0.12),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: color.withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Resolution ${request.status}',
            style: Theme.of(context).textTheme.titleSmall?.copyWith(
                  color: color,
                  fontWeight: FontWeight.w700,
                ),
          ),
          const SizedBox(height: 8),
          Text(
            request.status == 'Pending'
                ? 'This complaint is waiting for HOD/Admin approval before it moves to Resolved.'
                : request.status == 'Approved'
                    ? 'The resolve request was approved and the complaint can now be treated as resolved.'
                    : 'The resolve request was rejected and more work is still needed.',
            style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 8),
          Text(
            request.message.isEmpty ? 'No request note provided.' : request.message,
            style: Theme.of(context).textTheme.bodyMedium,
          ),
          if (request.requestedBy != null) ...[
            const SizedBox(height: 8),
            Text(
              'Requested by ${request.requestedBy!.name} on ${AppDateUtils.formatDateTime(request.requestedAt)}',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppTheme.textSecondary),
            ),
          ],
          if (request.reviewMessage.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              request.reviewMessage,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppTheme.textSecondary),
            ),
          ],
          if (request.reviewedBy != null && request.reviewedAt != null) ...[
            const SizedBox(height: 6),
            Text(
              'Reviewed by ${request.reviewedBy!.name} on ${AppDateUtils.formatDateTime(request.reviewedAt)}',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppTheme.textSecondary),
            ),
          ],
        ],
      ),
    );
  }
}

class _InfoChip extends StatelessWidget {
  const _InfoChip({required this.label, required this.value});

  final String label;
  final String value;

  Color _chipColor() {
    if (label == 'Status') {
      switch (value) {
        case 'Resolved':
        case 'Closed':
          return const Color(0xFF36D399);
        case 'In Progress':
        case 'Assigned':
          return AppTheme.secondaryAccent;
        case 'Pending':
          return AppTheme.warning;
      }
    }

    if (label == 'Priority') {
      switch (value) {
        case 'High':
          return const Color(0xFFF87171);
        case 'Low':
          return const Color(0xFF36D399);
        default:
          return AppTheme.warning;
      }
    }

    return AppTheme.textSecondary;
  }

  @override
  Widget build(BuildContext context) {
    final color = _chipColor();
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: color.withOpacity(0.12),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: color.withOpacity(0.2)),
      ),
      child: Text(
        '$label: $value',
        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              color: label == 'Status' || label == 'Priority' ? color : AppTheme.textPrimary,
              fontWeight: FontWeight.w600,
            ),
      ),
    );
  }
}
