import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models/feedback_model.dart';
import '../data/repositories/feedback_repository.dart';

final complaintFeedbackProvider = FutureProvider.family<FeedbackModel?, String>((ref, complaintId) async {
  return ref.watch(feedbackRepositoryProvider).getComplaintFeedback(complaintId);
});

final feedbackActionProvider =
    StateNotifierProvider<FeedbackActionController, AsyncValue<void>>((ref) {
  return FeedbackActionController(ref);
});

class FeedbackActionController extends StateNotifier<AsyncValue<void>> {
  FeedbackActionController(this._ref) : super(const AsyncData(null));

  final Ref _ref;

  Future<bool> submit({
    required String complaintId,
    required int rating,
    required String comment,
  }) async {
    state = const AsyncLoading();
    try {
      await _ref.read(feedbackRepositoryProvider).submitFeedback(
            complaintId: complaintId,
            rating: rating,
            comment: comment,
          );
      _ref.invalidate(complaintFeedbackProvider(complaintId));
      state = const AsyncData(null);
      return true;
    } catch (error, stackTrace) {
      state = AsyncError(error, stackTrace);
      return false;
    }
  }
}
