import 'package:equatable/equatable.dart';

import '../../../auth/data/models/user_model.dart';
import 'department_model.dart';

class ComplaintUpdateModel extends Equatable {
  const ComplaintUpdateModel({
    required this.status,
    required this.message,
    this.updatedByName,
    this.createdAt,
  });

  final String status;
  final String message;
  final String? updatedByName;
  final DateTime? createdAt;

  factory ComplaintUpdateModel.fromJson(Map<String, dynamic> json) {
    final updatedBy = json['updatedBy'];
    return ComplaintUpdateModel(
      status: json['status']?.toString() ?? '',
      message: json['message']?.toString() ?? '',
      updatedByName: updatedBy is Map<String, dynamic> ? updatedBy['name']?.toString() : null,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? ''),
    );
  }

  @override
  List<Object?> get props => [status, message, updatedByName, createdAt];
}

class ComplaintModel extends Equatable {
  const ComplaintModel({
    required this.id,
    required this.title,
    required this.description,
    required this.location,
    required this.category,
    required this.priority,
    required this.status,
    required this.imageUrl,
    this.department,
    this.user,
    this.assignedTo,
    this.createdAt,
    this.resolvedAt,
    this.resolutionRequest,
    required this.updates,
  });

  final String id;
  final String title;
  final String description;
  final String location;
  final String category;
  final String priority;
  final String status;
  final String imageUrl;
  final DepartmentModel? department;
  final UserModel? user;
  final UserModel? assignedTo;
  final DateTime? createdAt;
  final DateTime? resolvedAt;
  final ResolutionRequestModel? resolutionRequest;
  final List<ComplaintUpdateModel> updates;

  bool get canSubmitFeedback => status == 'Resolved' || status == 'Closed';
  bool get hasPendingResolutionRequest => resolutionRequest?.status == 'Pending';

  factory ComplaintModel.fromJson(Map<String, dynamic> json) {
    return ComplaintModel(
      id: json['_id']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      location: json['location']?.toString() ?? '',
      category: json['category']?.toString() ?? 'General',
      priority: json['priority']?.toString() ?? 'Medium',
      status: json['status']?.toString() ?? 'Pending',
      imageUrl: json['imageUrl']?.toString() ?? '',
      department: json['department'] is Map<String, dynamic>
          ? DepartmentModel.fromJson(json['department'] as Map<String, dynamic>)
          : null,
      user: json['userId'] is Map<String, dynamic>
          ? UserModel.fromJson(json['userId'] as Map<String, dynamic>)
          : null,
      assignedTo: json['assignedTo'] is Map<String, dynamic>
          ? UserModel.fromJson(json['assignedTo'] as Map<String, dynamic>)
          : null,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? ''),
      resolvedAt: DateTime.tryParse(json['resolvedAt']?.toString() ?? ''),
      resolutionRequest: json['resolutionRequest'] is Map<String, dynamic>
          ? ResolutionRequestModel.fromJson(json['resolutionRequest'] as Map<String, dynamic>)
          : null,
      updates: (json['updates'] as List<dynamic>? ?? [])
          .map((item) => ComplaintUpdateModel.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }

  @override
  List<Object?> get props => [id, title, status, priority, department, createdAt];
}

class ResolutionRequestModel extends Equatable {
  const ResolutionRequestModel({
    required this.status,
    required this.message,
    this.requestedBy,
    this.requestedAt,
    this.reviewedBy,
    this.reviewedAt,
    required this.reviewMessage,
  });

  final String status;
  final String message;
  final UserModel? requestedBy;
  final DateTime? requestedAt;
  final UserModel? reviewedBy;
  final DateTime? reviewedAt;
  final String reviewMessage;

  factory ResolutionRequestModel.fromJson(Map<String, dynamic> json) {
    return ResolutionRequestModel(
      status: json['status']?.toString() ?? 'None',
      message: json['message']?.toString() ?? '',
      requestedBy: json['requestedBy'] is Map<String, dynamic>
          ? UserModel.fromJson(json['requestedBy'] as Map<String, dynamic>)
          : null,
      requestedAt: DateTime.tryParse(json['requestedAt']?.toString() ?? ''),
      reviewedBy: json['reviewedBy'] is Map<String, dynamic>
          ? UserModel.fromJson(json['reviewedBy'] as Map<String, dynamic>)
          : null,
      reviewedAt: DateTime.tryParse(json['reviewedAt']?.toString() ?? ''),
      reviewMessage: json['reviewMessage']?.toString() ?? '',
    );
  }

  @override
  List<Object?> get props => [status, message, requestedAt, reviewedAt, reviewMessage];
}
