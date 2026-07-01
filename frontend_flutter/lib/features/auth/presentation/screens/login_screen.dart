import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/app_backdrop.dart';
import '../../../../core/widgets/custom_button.dart';
import '../../../../core/widgets/custom_text_field.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../providers/auth_provider.dart';
import '../widgets/auth_header.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    final success = await ref.read(authControllerProvider.notifier).login(
          email: _emailController.text.trim(),
          password: _passwordController.text.trim(),
        );

    if (!mounted) return;
    if (success) {
      context.go('/dashboard');
    } else {
      final message = ref.read(authControllerProvider).errorMessage ?? 'Login failed';
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);

    return Scaffold(
      body: AppBackdrop(
        child: SingleChildScrollView(
          child: Column(
            children: [
              const SizedBox(height: 18),
              const AuthHeader(
                title: 'Welcome to IQRA University',
                subtitle: 'Sign in to the IQRA University Complaints System to track complaints, routing, and resolution updates.',
                showHeroImage: false,
              ),
              const SizedBox(height: 28),
              GlassCard(
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                        decoration: BoxDecoration(
                          color: const Color(0xFFEFF3FB),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: const Color(0xFFD6E0F0)),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.verified_user_outlined, color: AppTheme.secondaryAccent, size: 20),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                'IQRA University Portal Access',
                                style: Theme.of(context).textTheme.titleSmall?.copyWith(
                                      color: AppTheme.textPrimary,
                                      fontWeight: FontWeight.w700,
                                    ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Use your official IQRA University credentials to continue.',
                        style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                              color: Colors.black,
                              fontWeight: FontWeight.w500,
                              height: 1.35,
                            ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Students, faculty, staff, department teams, and HOD accounts sign in here.',
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: Colors.black87,
                              fontWeight: FontWeight.w500,
                              height: 1.35,
                            ),
                      ),
                      const SizedBox(height: 20),
                      CustomTextField(
                        controller: _emailController,
                        label: 'Official University Email',
                        keyboardType: TextInputType.emailAddress,
                        suffixIcon: const Icon(Icons.alternate_email_rounded, color: AppTheme.textSecondary),
                        validator: (value) =>
                            (value == null || value.isEmpty) ? 'Email is required' : null,
                      ),
                      const SizedBox(height: 16),
                      CustomTextField(
                        controller: _passwordController,
                        label: 'Account Password',
                        obscureText: true,
                        suffixIcon: const Icon(Icons.lock_outline_rounded, color: AppTheme.textSecondary),
                        validator: (value) =>
                            (value == null || value.length < 6) ? 'Minimum 6 characters' : null,
                      ),
                      const SizedBox(height: 24),
                      CustomButton(
                        label: 'Login',
                        onPressed: _submit,
                        isLoading: authState.isLoading,
                        icon: Icons.login_rounded,
                      ),
                      const SizedBox(height: 16),
                      Center(
                        child: Text(
                          'Need a new university profile?',
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppTheme.textSecondary),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 14),
              TextButton(
                onPressed: () => context.push('/register'),
                child: const Text('Create a new account'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
