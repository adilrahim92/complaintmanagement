import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/widgets/empty_state.dart';
import '../../../../core/widgets/loading_list_shimmer.dart';
import '../../providers/notification_provider.dart';
import '../widgets/notification_tile.dart';

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final notificationsAsync = ref.watch(notificationsProvider);
    final actionState = ref.watch(notificationActionProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton(
            onPressed: actionState.isLoading
                ? null
                : () => ref.read(notificationActionProvider.notifier).readAll(),
            child: const Text('Read all'),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async => ref.invalidate(notificationsProvider),
        child: notificationsAsync.when(
          data: (notifications) => notifications.isEmpty
              ?  ListView(
                  children: [
                    SizedBox(height: 120),
                    EmptyState(
                      title: 'No notifications',
                      message: 'Complaint alerts and updates will appear here.',
                    ),
                  ],
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(20),
                  itemBuilder: (context, index) {
                    final item = notifications[index];
                    return NotificationTile(
                      notification: item,
                      onTap: () async {
                        if (!item.isRead) {
                          await ref.read(notificationActionProvider.notifier).markRead(item.id);
                        }
                        if (context.mounted && item.relatedComplaintId != null) {
                          context.push('/complaints/${item.relatedComplaintId}');
                        }
                      },
                    );
                  },
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemCount: notifications.length,
                ),
          loading: () => const Padding(
            padding: EdgeInsets.all(20),
            child: LoadingListShimmer(),
          ),
          error: (error, _) => ListView(
            padding: const EdgeInsets.all(20),
            children: [
              EmptyState(
                title: 'Unable to load notifications',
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
