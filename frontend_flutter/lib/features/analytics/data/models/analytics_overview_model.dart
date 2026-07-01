import 'package:equatable/equatable.dart';

class CategoryCount extends Equatable {
  const CategoryCount({
    required this.name,
    required this.count,
  });

  final String name;
  final int count;

  factory CategoryCount.fromJson(Map<String, dynamic> json) {
    return CategoryCount(
      name: json['_id']?.toString() ?? 'Unknown',
      count: json['count'] as int? ?? 0,
    );
  }

  @override
  List<Object?> get props => [name, count];
}

class AnalyticsOverviewModel extends Equatable {
  const AnalyticsOverviewModel({
    required this.totalComplaints,
    required this.pending,
    required this.assigned,
    required this.inProgress,
    required this.resolved,
    required this.closed,
    required this.averageResolutionHours,
    required this.categories,
  });

  final int totalComplaints;
  final int pending;
  final int assigned;
  final int inProgress;
  final int resolved;
  final int closed;
  final String averageResolutionHours;
  final List<CategoryCount> categories;

  factory AnalyticsOverviewModel.fromJson(Map<String, dynamic> json) {
    return AnalyticsOverviewModel(
      totalComplaints: json['totalComplaints'] as int? ?? 0,
      pending: json['pending'] as int? ?? 0,
      assigned: json['assigned'] as int? ?? 0,
      inProgress: json['inProgress'] as int? ?? 0,
      resolved: json['resolved'] as int? ?? 0,
      closed: json['closed'] as int? ?? 0,
      averageResolutionHours: json['averageResolutionHours']?.toString() ?? '0',
      categories: (json['complaintsPerCategory'] as List<dynamic>? ?? [])
          .map((item) => CategoryCount.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }

  @override
  List<Object?> get props => [
        totalComplaints,
        pending,
        assigned,
        inProgress,
        resolved,
        closed,
        averageResolutionHours,
        categories,
      ];
}
