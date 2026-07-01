import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';

class RatingSelector extends StatelessWidget {
  const RatingSelector({
    super.key,
    required this.rating,
    required this.onChanged,
  });

  final int rating;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: List.generate(5, (index) {
        final current = index + 1;
        return IconButton(
          onPressed: () => onChanged(current),
          icon: Icon(
            current <= rating ? Icons.star_rounded : Icons.star_outline_rounded,
            color: current <= rating ? AppTheme.warning : AppTheme.textSecondary,
            size: 34,
          ),
        );
      }),
    );
  }
}
