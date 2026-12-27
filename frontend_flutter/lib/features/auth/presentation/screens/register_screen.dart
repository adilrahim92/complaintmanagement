import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/app_backdrop.dart';
import '../../../../core/widgets/custom_button.dart';
import '../../../../core/widgets/custom_text_field.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../complaints/data/models/department_model.dart';
import '../../../complaints/providers/complaint_provider.dart';
import '../../providers/auth_provider.dart';
import '../widgets/auth_header.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _idController = TextEditingController();
  final _passwordController = TextEditingController();

  String _role = 'Student';
  DepartmentModel? _department;

  static const List<String> _roles = [
    'Student',
    'Faculty',
    'Staff',
    'Admin',
    'Department Staff',
    'HOD',
  ];

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _idController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  bool get _needsDepartment => _role == 'Department Staff' || _role == 'HOD';

  void _updateRole(String? value) {
    final role = value ?? 'Student';
    setState(() {
      _role = role;
      if (!_needsDepartment) {
        _department = null;
      }
    });
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    final success = await ref.read(authControllerProvider.notifier).register(
          name: _nameController.text.trim(),
          email: _emailController.text.trim(),
          rollNumberOrEmployeeId: _idController.text.trim(),
          password: _passwordController.text.trim(),
          role: _role,
          department: _department?.id,
        );

    if (!mounted) return;
    if (success) {
      context.go('/dashboard');
    } else {
      final message = ref.read(authControllerProvider).errorMessage ??
          'Registration failed';
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(message)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);
    final departmentsAsync = ref.watch(departmentListProvider);

    return Scaffold(
      body: AppBackdrop(
        child: SingleChildScrollView(
          child: Column(
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: () => context.pop(),
                    icon: const Icon(Icons.arrow_back_rounded),
                  ),
                ],
              ),
              const AuthHeader(
                title: 'Create IQRA University Account',
                subtitle:
                    'Register with your official university email and the role assigned by IQRA University.',
              ),
              const SizedBox(height: 28),
              GlassCard(
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'University Registration',
                        style: Theme.of(context)
                            .textTheme
                            .titleLarge
                            ?.copyWith(color: AppTheme.textPrimary),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Create a verified IQRA University profile to submit or manage complaints.',
                        style: Theme.of(context)
                            .textTheme
                            .bodyMedium
                            ?.copyWith(color: AppTheme.textSecondary),
                      ),
                      const SizedBox(height: 20),
                      CustomTextField(
                        controller: _nameController,
                        label: 'Full Name',
                        validator: (value) => (value == null || value.isEmpty)
                            ? 'Name is required'
                            : null,
                      ),
                      const SizedBox(height: 16),
                      CustomTextField(
                        controller: _emailController,
                        label: 'University Email',
                        keyboardType: TextInputType.emailAddress,
                        validator: (value) => (value == null || value.isEmpty)
                            ? 'Email is required'
                            : null,
                      ),
                      const SizedBox(height: 16),
                      CustomTextField(
                        controller: _idController,
                        label: 'Roll Number / Employee ID',
                        validator: (value) => (value == null || value.isEmpty)
                            ? 'This field is required'
                            : null,
                      ),
                      const SizedBox(height: 16),
                      DropdownButtonFormField<String>(
                        value: _role,
                        dropdownColor: Colors.white,
                        decoration: const InputDecoration(labelText: 'Role'),
                        items: _roles
                            .map((role) => DropdownMenuItem<String>(
                                value: role, child: Text(role)))
                            .toList(),
                        onChanged: _updateRole,
                      ),
                      if (_needsDepartment) ...[
                        const SizedBox(height: 16),
                        departmentsAsync.when(
                          data: (departments) =>
                              DropdownButtonFormField<DepartmentModel>(
                            value: _department,
                            dropdownColor: Colors.white,
                            decoration:
                                const InputDecoration(labelText: 'Department'),
                            items: departments
                                .map(
                                  (department) =>
                                      DropdownMenuItem<DepartmentModel>(
                                    value: department,
                                    child: Text(department.name),
                                  ),
                                )
                                .toList(),
                            onChanged: (value) =>
                                setState(() => _department = value),
                            validator: (_) =>
                                _needsDepartment && _department == null
                                    ? 'Department is required'
                                    : null,
                          ),
                          loading: () => const LinearProgressIndicator(),
                          error: (_, __) =>
                              const Text('Failed to load departments'),
                        ),
                      ],
                      const SizedBox(height: 16),
                      CustomTextField(
                        controller: _passwordController,
                        label: 'Password',
                        obscureText: true,
                        validator: (value) =>
                            (value == null || value.length < 6)
                                ? 'Minimum 6 characters'
                                : null,
                      ),
                      const SizedBox(height: 24),
                      CustomButton(
                        label: 'Register',
                        onPressed: _submit,
                        isLoading: authState.isLoading,
                        icon: Icons.person_add_alt_1_rounded,
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
