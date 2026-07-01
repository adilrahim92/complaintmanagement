import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_staggered_animations/flutter_staggered_animations.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/utils/app_asset_utils.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/empty_state.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/widgets/loading_list_shimmer.dart';
import '../../../auth/providers/auth_provider.dart';
import '../../data/models/complaint_model.dart';
import '../../providers/complaint_provider.dart';
import '../widgets/complaint_card.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authControllerProvider);
    final complaintsAsync = ref.watch(dashboardComplaintsProvider);
    final user = authState.user;
    final heroAsset = AppAssetUtils.dashboardHeroForUser(user);

    return Scaffold(
      appBar: AppBar(
        title: const Text('IQRA University'),
        actions: [
          IconButton(
            onPressed: () => context.push('/notifications'),
            icon: const Icon(Icons.notifications_active_outlined),
          ),
          IconButton(
            onPressed: () => context.push('/profile'),
            icon: const Icon(Icons.person_outline_rounded),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/complaints/create'),
        label: const Text('New Complaint'),
        icon: const Icon(Icons.add_rounded),
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(dashboardComplaintsProvider);
          ref.invalidate(departmentComplaintsProvider);
          ref.invalidate(submittedComplaintsProvider);
        },
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 120),
          children: [
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(22),
                    child: Stack(
                      children: [
                        AspectRatio(
                          aspectRatio: 1.5,
                          child: Image.asset(
                            heroAsset,
                            fit: BoxFit.cover,
                          ),
                        ),
                        Positioned.fill(
                          child: DecoratedBox(
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                                colors: [
                                  Colors.transparent,
                                  Colors.black.withOpacity(0.56),
                                ],
                              ),
                            ),
                          ),
                        ),
                        Positioned(
                          left: 18,
                          top: 18,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                            decoration: BoxDecoration(
                              color: Colors.black.withOpacity(0.32),
                              borderRadius: BorderRadius.circular(999),
                              border: Border.all(color: Colors.white.withOpacity(0.4)),
                            ),
                            child: Text(
                              user?.role ?? 'Campus User',
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    fontWeight: FontWeight.w700,
                                  ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),
                  Text('Hello, ${user?.name ?? 'User'}', style: Theme.of(context).textTheme.headlineSmall),
                  const SizedBox(height: 8),
                  Text(
                    user?.isAdmin ?? false
                        ? 'Monitor all campus complaints, review resolve requests, and keep departments moving.'
                        : user?.isDepartmentRole ?? false
                            ? 'Review department complaints, send resolve requests, and follow approval status in one place.'
                            : 'Track campus complaints, monitor progress, and review status updates in one place.',
                    style: Theme.of(context).textTheme.bodyLarge?.copyWith(color: AppTheme.textSecondary),
                  ),
                  const SizedBox(height: 20),
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    children: [
                      if ((user?.isAdmin ?? false) || (user?.isDepartmentRole ?? false))
                        _QuickActionChip(
                          label: 'My Complaints',
                          icon: Icons.assignment_outlined,
                          onTap: () => context.push('/complaints/my'),
                        ),
                      _QuickActionChip(
                        label: 'My Submitted',
                        icon: Icons.outbox_outlined,
                        onTap: () => context.push('/complaints/submitted'),
                      ),
                      _QuickActionChip(
                        label: 'Create Complaint',
                        icon: Icons.edit_note_rounded,
                        onTap: () => context.push('/complaints/create'),
                      ),
                      if (user?.isAdmin ?? false)
                        _QuickActionChip(
                          label: 'Admin Analytics',
                          icon: Icons.analytics_outlined,
                          onTap: () => context.push('/admin-summary'),
                        ),
                      if (user?.isHod ?? false)
                        _QuickActionChip(
                          label: 'Department Insights',
                          icon: Icons.bar_chart_rounded,
                          onTap: () => context.push('/hod-analytics'),
                        ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),
            complaintsAsync.when(
              data: (complaints) => _DashboardContent(
                complaints: complaints,
                title: (user?.isAdmin ?? false) || (user?.isDepartmentRole ?? false)
                    ? 'Department Complaints'
                    : 'My Submitted Complaints',
                emptyMessage: (user?.isAdmin ?? false) || (user?.isDepartmentRole ?? false)
                    ? 'Complaints routed to your department will appear here.'
                    : 'Complaints you submit yourself will appear here.',
              ),
              loading: () => const LoadingListShimmer(),
              error: (error, _) => EmptyState(
                title: 'Unable to load complaints',
                message: error.toString(),
                icon: Icons.error_outline_rounded,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DashboardContent extends StatelessWidget {
  const _DashboardContent({
    required this.complaints,
    required this.title,
    required this.emptyMessage,
  });

  final List<ComplaintModel> complaints;
  final String title;
  final String emptyMessage;

  @override
  Widget build(BuildContext context) {
    final total = complaints.length;
    final pending = complaints.where((item) => item.status == 'Pending').length;
    final resolved = complaints.where((item) => item.status == 'Resolved' || item.status == 'Closed').length;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(child: _MetricCard(label: 'Total', value: '$total')),
            const SizedBox(width: 12),
            Expanded(child: _MetricCard(label: 'Pending', value: '$pending')),
            const SizedBox(width: 12),
            Expanded(child: _MetricCard(label: 'Resolved', value: '$resolved')),
          ],
        ),
        const SizedBox(height: 20),
        Text(title, style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        if (complaints.isEmpty)
          EmptyState(
            title: 'No complaints yet',
            message: emptyMessage,
          )
        else
          AnimationLimiter(
            child: Column(
              children: List.generate(complaints.length.clamp(0, 5), (index) {
                final complaint = complaints[index];
                return AnimationConfiguration.staggeredList(
                  position: index,
                  duration: const Duration(milliseconds: 350),
                  child: SlideAnimation(
                    verticalOffset: 24,
                    child: FadeInAnimation(
                      child: Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: ComplaintCard(
                          complaint: complaint,
                          onTap: () => context.push('/complaints/${complaint.id}'),
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
      ],
    );
  }
}

class _MetricCard extends StatelessWidget {
  const _MetricCard({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: AppTheme.textSecondary)),
          const SizedBox(height: 8),
          Text(value, style: Theme.of(context).textTheme.headlineSmall),
        ],
      ),
    );
  }
}

class _QuickActionChip extends StatelessWidget {
  const _QuickActionChip({
    required this.label,
    required this.icon,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      onPressed: onTap,
      avatar: Icon(icon, size: 18),
      label: Text(label),
    );
  }
}
