import 'package:equatable/equatable.dart';

class UserModel extends Equatable {
  const UserModel({
    required this.id,
    required this.name,
    required this.email,
    required this.rollNumberOrEmployeeId,
    required this.role,
    this.departmentId,
    this.departmentName,
    required this.isActive,
  });

  final String id;
  final String name;
  final String email;
  final String rollNumberOrEmployeeId;
  final String role;
  final String? departmentId;
  final String? departmentName;
  final bool isActive;

  bool get isAdmin => role == 'Admin';
  bool get isHod => role == 'HOD';
  bool get isDepartmentStaff => role == 'Department Staff';
  bool get isDepartmentRole => isHod || isDepartmentStaff;

  factory UserModel.fromJson(Map<String, dynamic> json) {
    final department = json['department'];
    return UserModel(
      id: json['_id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      rollNumberOrEmployeeId: json['rollNumberOrEmployeeId']?.toString() ?? '',
      role: json['role']?.toString() ?? 'Student',
      departmentId: department is Map<String, dynamic> ? department['_id']?.toString() : department?.toString(),
      departmentName: department is Map<String, dynamic> ? department['name']?.toString() : null,
      isActive: json['isActive'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() => {
        '_id': id,
        'name': name,
        'email': email,
        'rollNumberOrEmployeeId': rollNumberOrEmployeeId,
        'role': role,
        'department': departmentId == null
            ? null
            : {
                '_id': departmentId,
                'name': departmentName,
              },
        'isActive': isActive,
      };

  @override
  List<Object?> get props => [id, name, email, role, departmentId, departmentName, isActive];
}
