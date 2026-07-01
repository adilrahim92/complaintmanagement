import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/custom_button.dart';
import '../../../../core/widgets/custom_text_field.dart';
import '../../../../core/widgets/empty_state.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../auth/providers/auth_provider.dart';
import '../../../complaints/providers/complaint_provider.dart';
import '../../providers/feedback_provider.dart';
import '../widgets/rating_selector.dart';

class FeedbackScreen extends ConsumerStatefulWidget {
  const FeedbackScreen({
    super.key,
    required this.complaintId,
  });

  final String complaintId;

  @override
  ConsumerState<FeedbackScreen> createState() => _FeedbackScreenState();
}

class _FeedbackScreenState extends ConsumerState<FeedbackScreen> {
  final _commentController = TextEditingController();
  int _rating = 4;

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final success = await ref.read(feedbackActionProvider.notifier).submit(
          complaintId: widget.complaintId,
          rating: _rating,
          comment: _commentController.text.trim(),
        );

    if (!mounted) return;
    if (success) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Feedback submitted successfully.')),
      );
      context.pop();
    } else {
      final error = ref.read(feedbackActionProvider).error.toString();
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final existingFeedback = ref.watch(complaintFeedbackProvider(widget.complaintId));
    final actionState = ref.watch(feedbackActionProvider);
    final complaintAsync = ref.watch(complaintDetailsProvider(widget.complaintId));
    final user = ref.watch(authControllerProvider).user;

    return Scaffold(
      appBar: AppBar(title: const Text('Complaint Feedback')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: complaintAsync.when(
          data: (complaint) {
            final isComplaintOwner = complaint.user?.id == user?.id;

            if (!isComplaintOwner) {
              return const EmptyState(
                title: 'Feedback not allowed',
                message: 'Only the original complaint submitter can give feedback after resolution.',
                icon: Icons.lock_outline_rounded,
              );
            }

            if (!complaint.canSubmitFeedback) {
              return const EmptyState(
                title: 'Feedback not available yet',
                message: 'You can submit feedback after the complaint is resolved or closed.',
                icon: Icons.rate_review_outlined,
              );
            }

            return existingFeedback.when(
              data: (feedback) => GlassCard(
                child: feedback != null
                    ? Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Feedback already submitted',
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(color: AppTheme.textPrimary),
                          ),
                          const SizedBox(height: 16),
                          Text('Rating: ${feedback.rating}/5'),
                          const SizedBox(height: 8),
                          Text('Sentiment: ${feedback.sentiment}'),
                          const SizedBox(height: 8),
                          Text(feedback.comment.isEmpty ? 'No comment provided.' : feedback.comment),
                        ],
                      )
                    : Column(
                        children: [
                          Text(
                            'How was your complaint resolution?',
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(color: AppTheme.textPrimary),
                          ),
                          const SizedBox(height: 20),
                          RatingSelector(
                            rating: _rating,
                            onChanged: (value) => setState(() => _rating = value),
                          ),
                          const SizedBox(height: 16),
                          CustomTextField(
                            controller: _commentController,
                            label: 'Comment',
                            maxLines: 4,
                          ),
                          const SizedBox(height: 24),
                          CustomButton(
                            label: 'Submit Feedback',
                            onPressed: _submit,
                            isLoading: actionState.isLoading,
                          ),
                        ],
                      ),
              ),
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (_, __) => GlassCard(
                child: Column(
                  children: [
                    Text(
                      'How was your complaint resolution?',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(color: AppTheme.textPrimary),
                    ),
                    const SizedBox(height: 20),
                    RatingSelector(
                      rating: _rating,
                      onChanged: (value) => setState(() => _rating = value),
                    ),
                    const SizedBox(height: 16),
                    CustomTextField(
                      controller: _commentController,
                      label: 'Comment',
                      maxLines: 4,
                    ),
                    const SizedBox(height: 24),
                    CustomButton(
                      label: 'Submit Feedback',
                      onPressed: _submit,
                      isLoading: actionState.isLoading,
                    ),
                  ],
                ),
              ),
            );
          },
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (error, _) => Center(child: Text(error.toString())),
        ),
      ),
    );
  }
}
