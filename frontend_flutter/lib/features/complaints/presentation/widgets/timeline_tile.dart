import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/date_utils.dart';
import '../../data/models/complaint_model.dart';

class ComplaintTimelineTile extends StatelessWidget {
  const ComplaintTimelineTile({
    super.key,
    required this.update,
    required this.isLast,
  });

  final ComplaintUpdateModel update;
  final bool isLast;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Column(
          children: [
            Container(
              width: 14,
              height: 14,
              decoration: const BoxDecoration(
                shape: BoxShape.circle,
                color: AppTheme.warning,
              ),
            ),
            if (!isLast)
              Container(
                width: 2,
                height: 58,
                color: Colors.white24,
              ),
          ],
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.only(bottom: 18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(update.status, style: Theme.of(context).textTheme.titleSmall),
                const SizedBox(height: 6),
                Text(update.message),
                const SizedBox(height: 4),
                Text(
                  '${update.updatedByName ?? 'System'} - ${AppDateUtils.formatDateTime(update.createdAt)}',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppTheme.textSecondary),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
