import 'package:equatable/equatable.dart';

class FeedbackModel extends Equatable {
  const FeedbackModel({
    required this.id,
    required this.rating,
    required this.comment,
    required this.sentiment,
  });

  final String id;
  final int rating;
  final String comment;
  final String sentiment;

  factory FeedbackModel.fromJson(Map<String, dynamic> json) {
    return FeedbackModel(
      id: json['_id']?.toString() ?? '',
      rating: json['rating'] as int? ?? 0,
      comment: json['comment']?.toString() ?? '',
      sentiment: json['sentiment']?.toString() ?? 'neutral',
    );
  }

  @override
  List<Object?> get props => [id, rating, comment, sentiment];
}
