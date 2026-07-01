import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/date_utils.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../data/models/complaint_model.dart';

class ComplaintCard extends StatelessWidget {
  const ComplaintCard({
    super.key,
    required this.complaint,
    this.onTap,
  });

  final ComplaintModel complaint;
  final VoidCallback? onTap;

  Color _priorityColor(String priority) {
    switch (priority) {
      case 'High':
        return const Color(0xFFF87171);
      case 'Low':
        return const Color(0xFF36D399);
      default:
        return AppTheme.warning;
    }
  }

  Color _statusColor(String status) {
    switch (status) {
      case 'Resolved':
      case 'Closed':
        return const Color(0xFF36D399);
      case 'In Progress':
      case 'Assigned':
        return AppTheme.secondaryAccent;
      case 'Pending':
        return AppTheme.warning;
      default:
        return AppTheme.textSecondary;
    }
  }

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(24),
      onTap: onTap,
      child: GlassCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    complaint.title,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: _priorityColor(complaint.priority).withOpacity(0.16),
                    borderRadius: BorderRadius.circular(50),
                  ),
                  child: Text(complaint.priority),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Text(
              complaint.description,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: AppTheme.textSecondary),
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                const Icon(Icons.apartment_rounded, size: 18),
                const SizedBox(width: 8),
                Expanded(child: Text(complaint.department?.name ?? 'Unassigned')),
                _Badge(
                  label: complaint.status,
                  color: _statusColor(complaint.status),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              AppDateUtils.formatDateTime(complaint.createdAt),
              style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppTheme.textSecondary),
            ),
          ],
        ),
      ),
    );
  }
}

class _Badge extends StatelessWidget {
  const _Badge({
    required this.label,
    required this.color,
  });

  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color.withOpacity(0.16),
        borderRadius: BorderRadius.circular(50),
        border: Border.all(color: color.withOpacity(0.22)),
      ),
      child: Text(
        label,
        style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: color,
              fontWeight: FontWeight.w600,
            ),
      ),
    );
  }
}
