import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../features/analytics/presentation/screens/admin_summary_screen.dart';
import '../features/analytics/presentation/screens/hod_analytics_screen.dart';
import '../features/auth/presentation/screens/login_screen.dart';
import '../features/auth/presentation/screens/register_screen.dart';
import '../features/auth/presentation/screens/splash_screen.dart';
import '../features/complaints/presentation/screens/complaint_detail_screen.dart';
import '../features/complaints/presentation/screens/create_complaint_screen.dart';
import '../features/complaints/presentation/screens/dashboard_screen.dart';
import '../features/complaints/presentation/screens/my_complaints_screen.dart';
import '../features/complaints/presentation/screens/my_submitted_complaints_screen.dart';
import '../features/feedback/presentation/screens/feedback_screen.dart';
import '../features/notifications/presentation/screens/notifications_screen.dart';
import '../features/profile/presentation/screens/profile_screen.dart';

final appRouter = GoRouter(
  initialLocation: '/splash',
  routes: [
    GoRoute(
      path: '/splash',
      builder: (_, __) => const SplashScreen(),
    ),
    GoRoute(
      path: '/login',
      pageBuilder: (_, state) => CustomTransitionPage<void>(
        key: state.pageKey,
        child: const LoginScreen(),
        transitionDuration: const Duration(milliseconds: 650),
        reverseTransitionDuration: const Duration(milliseconds: 450),
        transitionsBuilder: (_, animation, __, child) => FadeTransition(
          opacity: animation,
          child: SlideTransition(
            position: Tween<Offset>(
              begin: const Offset(0.08, 0.02),
              end: Offset.zero,
            ).animate(CurvedAnimation(parent: animation, curve: Curves.easeInOutCubic)),
            child: child,
          ),
        ),
      ),
    ),
    GoRoute(
      path: '/register',
      builder: (_, __) => const RegisterScreen(),
    ),
    GoRoute(
      path: '/dashboard',
      pageBuilder: (_, state) => CustomTransitionPage<void>(
        key: state.pageKey,
        child: const DashboardScreen(),
        transitionDuration: const Duration(milliseconds: 650),
        reverseTransitionDuration: const Duration(milliseconds: 450),
        transitionsBuilder: (_, animation, __, child) => FadeTransition(
          opacity: animation,
          child: SlideTransition(
            position: Tween<Offset>(
              begin: const Offset(0.08, 0.02),
              end: Offset.zero,
            ).animate(CurvedAnimation(parent: animation, curve: Curves.easeInOutCubic)),
            child: child,
          ),
        ),
      ),
    ),
    GoRoute(
      path: '/complaints/create',
      builder: (_, __) => const CreateComplaintScreen(),
    ),
    GoRoute(
      path: '/complaints/my',
      builder: (_, __) => const MyComplaintsScreen(),
    ),
    GoRoute(
      path: '/complaints/submitted',
      builder: (_, __) => const MySubmittedComplaintsScreen(),
    ),
    GoRoute(
      path: '/complaints/:id',
      builder: (_, state) =>
          ComplaintDetailScreen(complaintId: state.pathParameters['id']!),
    ),
    GoRoute(
      path: '/notifications',
      builder: (_, __) => const NotificationsScreen(),
    ),
    GoRoute(
      path: '/feedback/:complaintId',
      builder: (_, state) =>
          FeedbackScreen(complaintId: state.pathParameters['complaintId']!),
    ),
    GoRoute(
      path: '/profile',
      builder: (_, __) => const ProfileScreen(),
    ),
    GoRoute(
      path: '/admin-summary',
      builder: (_, __) => const AdminSummaryScreen(),
    ),
    GoRoute(
      path: '/hod-analytics',
      builder: (_, __) => const HodAnalyticsScreen(),
    ),
  ],
);
