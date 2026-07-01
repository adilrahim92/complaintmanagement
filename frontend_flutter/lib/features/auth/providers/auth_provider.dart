import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/services/storage_service.dart';
import '../data/models/user_model.dart';
import '../data/repositories/auth_repository.dart';

class AuthState {
  const AuthState({
    this.user,
    this.token,
    this.isLoading = false,
    this.errorMessage,
    this.initialized = false,
  });

  final UserModel? user;
  final String? token;
  final bool isLoading;
  final String? errorMessage;
  final bool initialized;

  bool get isAuthenticated => token != null && user != null;

  AuthState copyWith({
    UserModel? user,
    String? token,
    bool? isLoading,
    String? errorMessage,
    bool? initialized,
    bool clearError = false,
  }) {
    return AuthState(
      user: user ?? this.user,
      token: token ?? this.token,
      isLoading: isLoading ?? this.isLoading,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      initialized: initialized ?? this.initialized,
    );
  }
}

final authControllerProvider = StateNotifierProvider<AuthController, AuthState>((ref) {
  return AuthController(
    ref.watch(authRepositoryProvider),
    ref.watch(storageServiceProvider),
  );
});

class AuthController extends StateNotifier<AuthState> {
  AuthController(this._repository, this._storage) : super(const AuthState());

  final AuthRepository _repository;
  final StorageService _storage;

  Future<void> initialize() async {
    final token = _storage.token;
    final user = _storage.user;

    if (token == null || user == null) {
      state = const AuthState(initialized: true);
      return;
    }

    state = AuthState(
      user: user,
      token: token,
      initialized: true,
    );
  }

  Future<bool> login({
    required String email,
    required String password,
  }) async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final session = await _repository.login(email: email, password: password);
      await _storage.saveSession(session.token, session.user);
      state = AuthState(
        user: session.user,
        token: session.token,
        initialized: true,
      );
      return true;
    } catch (error) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: error.toString().replaceFirst('Exception: ', ''),
        initialized: true,
      );
      return false;
    }
  }

  Future<bool> register({
    required String name,
    required String email,
    required String rollNumberOrEmployeeId,
    required String password,
    required String role,
    String? department,
  }) async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final session = await _repository.register(
        name: name,
        email: email,
        rollNumberOrEmployeeId: rollNumberOrEmployeeId,
        password: password,
        role: role,
        department: department,
      );
      await _storage.saveSession(session.token, session.user);
      state = AuthState(
        user: session.user,
        token: session.token,
        initialized: true,
      );
      return true;
    } catch (error) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: error.toString().replaceFirst('Exception: ', ''),
        initialized: true,
      );
      return false;
    }
  }

  Future<void> logout() async {
    await _storage.clearSession();
    state = const AuthState(initialized: true);
  }
}
