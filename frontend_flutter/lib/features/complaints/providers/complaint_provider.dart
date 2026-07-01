import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../auth/providers/auth_provider.dart';
import '../data/models/complaint_model.dart';
import '../data/models/department_model.dart';
import '../data/repositories/complaint_repository.dart';

final departmentListProvider = FutureProvider<List<DepartmentModel>>((ref) async {
  return ref.watch(complaintRepositoryProvider).getDepartments();
});

final dashboardComplaintsProvider = FutureProvider<List<ComplaintModel>>((ref) async {
  final user = ref.watch(authControllerProvider).user;
  final repository = ref.watch(complaintRepositoryProvider);

  if (user == null) {
    return [];
  }

  if (user.isAdmin || user.isDepartmentRole) {
    return repository.getComplaints();
  }

  return repository.getMyComplaints();
});

final departmentComplaintsProvider = FutureProvider<List<ComplaintModel>>((ref) async {
  final user = ref.watch(authControllerProvider).user;

  if (user == null || (!user.isAdmin && !user.isDepartmentRole)) {
    return [];
  }

  return ref.watch(complaintRepositoryProvider).getComplaints();
});

final submittedComplaintsProvider = FutureProvider<List<ComplaintModel>>((ref) async {
  return ref.watch(complaintRepositoryProvider).getMyComplaints();
});

final complaintDetailsProvider = FutureProvider.family<ComplaintModel, String>((ref, complaintId) async {
  return ref.watch(complaintRepositoryProvider).getComplaintById(complaintId);
});

final complaintActionProvider =
    StateNotifierProvider<ComplaintActionController, AsyncValue<void>>((ref) {
  return ComplaintActionController(ref);
});

class ComplaintActionController extends StateNotifier<AsyncValue<void>> {
  ComplaintActionController(this._ref) : super(const AsyncData(null));

  final Ref _ref;

  Future<bool> createComplaint({
    required String title,
    required String description,
    required String location,
    String? category,
    String? departmentId,
    String? imagePath,
  }) async {
    state = const AsyncLoading();
    try {
      await _ref.read(complaintRepositoryProvider).createComplaint(
            title: title,
            description: description,
            location: location,
            category: category,
            departmentId: departmentId,
            imagePath: imagePath,
          );
      _ref.invalidate(dashboardComplaintsProvider);
      _ref.invalidate(departmentComplaintsProvider);
      _ref.invalidate(submittedComplaintsProvider);
      state = const AsyncData(null);
      return true;
    } catch (error, stackTrace) {
      state = AsyncError(error, stackTrace);
      return false;
    }
  }

  Future<bool> requestResolve({
    required String complaintId,
    String? message,
  }) async {
    state = const AsyncLoading();
    try {
      await _ref.read(complaintRepositoryProvider).requestResolve(
            complaintId: complaintId,
            message: message,
          );
      _ref.invalidate(dashboardComplaintsProvider);
      _ref.invalidate(departmentComplaintsProvider);
      _ref.invalidate(submittedComplaintsProvider);
      _ref.invalidate(complaintDetailsProvider(complaintId));
      state = const AsyncData(null);
      return true;
    } catch (error, stackTrace) {
      state = AsyncError(error, stackTrace);
      return false;
    }
  }

  Future<bool> approveResolve({
    required String complaintId,
    String? message,
  }) async {
    state = const AsyncLoading();
    try {
      await _ref.read(complaintRepositoryProvider).approveResolve(
            complaintId: complaintId,
            message: message,
          );
      _ref.invalidate(dashboardComplaintsProvider);
      _ref.invalidate(departmentComplaintsProvider);
      _ref.invalidate(submittedComplaintsProvider);
      _ref.invalidate(complaintDetailsProvider(complaintId));
      state = const AsyncData(null);
      return true;
    } catch (error, stackTrace) {
      state = AsyncError(error, stackTrace);
      return false;
    }
  }
}
