import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/services/api_client.dart';
import '../models/complaint_model.dart';
import '../models/department_model.dart';

final complaintRepositoryProvider = Provider<ComplaintRepository>((ref) {
  return ComplaintRepository(ref.watch(dioProvider));
});

class ComplaintRepository {
  const ComplaintRepository(this._dio);

  final Dio _dio;

  Future<List<DepartmentModel>> getDepartments() async {
    try {
      final response = await _dio.get('/departments');
      final departments = response.data['departments'] as List<dynamic>? ?? [];
      return departments
          .map((item) => DepartmentModel.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<List<ComplaintModel>> getComplaints() async {
    try {
      final response = await _dio.get('/complaints');
      final complaints = response.data['complaints'] as List<dynamic>? ?? [];
      return complaints
          .map((item) => ComplaintModel.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<List<ComplaintModel>> getMyComplaints() async {
    try {
      final response = await _dio.get('/complaints/my');
      final complaints = response.data['complaints'] as List<dynamic>? ?? [];
      return complaints
          .map((item) => ComplaintModel.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<void> requestResolve({
    required String complaintId,
    String? message,
  }) async {
    try {
      await _dio.patch('/complaints/$complaintId/request-resolve', data: {
        if (message != null && message.isNotEmpty) 'message': message,
      });
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<void> approveResolve({
    required String complaintId,
    String? message,
  }) async {
    try {
      await _dio.patch('/complaints/$complaintId/approve-resolve', data: {
        if (message != null && message.isNotEmpty) 'message': message,
      });
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<ComplaintModel> getComplaintById(String complaintId) async {
    try {
      final response = await _dio.get('/complaints/$complaintId');
      return ComplaintModel.fromJson(response.data['complaint'] as Map<String, dynamic>);
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<void> createComplaint({
    required String title,
    required String description,
    required String location,
    String? category,
    String? departmentId,
    String? imagePath,
  }) async {
    try {
      final formData = FormData.fromMap({
        'title': title,
        'description': description,
        'location': location,
        if (category != null && category.isNotEmpty) 'category': category,
        if (departmentId != null && departmentId.isNotEmpty) 'department': departmentId,
        if (imagePath != null && imagePath.isNotEmpty)
          'image': await MultipartFile.fromFile(imagePath),
      });

      await _dio.post('/complaints', data: formData);
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }
}
