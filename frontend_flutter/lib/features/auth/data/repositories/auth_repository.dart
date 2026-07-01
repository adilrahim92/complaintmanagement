import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/services/api_client.dart';
import '../models/user_model.dart';

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository(ref.watch(dioProvider));
});

class AuthSession {
  const AuthSession({
    required this.token,
    required this.user,
  });

  final String token;
  final UserModel user;
}

class AuthRepository {
  const AuthRepository(this._dio);

  final Dio _dio;

  Future<AuthSession> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _dio.post('/auth/login', data: {
        'email': email,
        'password': password,
      });

      return AuthSession(
        token: response.data['token']?.toString() ?? '',
        user: UserModel.fromJson(response.data['user'] as Map<String, dynamic>),
      );
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<AuthSession> register({
    required String name,
    required String email,
    required String rollNumberOrEmployeeId,
    required String password,
    required String role,
    String? department,
  }) async {
    try {
      final response = await _dio.post('/auth/register', data: {
        'name': name,
        'email': email,
        'rollNumberOrEmployeeId': rollNumberOrEmployeeId,
        'password': password,
        'role': role,
        if (department != null && department.isNotEmpty) 'department': department,
      });

      return AuthSession(
        token: response.data['token']?.toString() ?? '',
        user: UserModel.fromJson(response.data['user'] as Map<String, dynamic>),
      );
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }

  Future<UserModel> getProfile() async {
    try {
      final response = await _dio.get('/auth/me');
      return UserModel.fromJson(response.data['user'] as Map<String, dynamic>);
    } catch (error) {
      throw ApiException(mapDioError(error));
    }
  }
}
