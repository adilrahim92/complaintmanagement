// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTheme {
  static const Color background = Color(0xFFF7F8FC);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceElevated = Color(0xFFEFF3FB);
  static const Color accent = Color(0xFFF4C53F);
  static const Color secondaryAccent = Color(0xFF244FA3);
  static const Color success = Color(0xFF36D399);
  static const Color warning = Color(0xFFF4C53F);
  static const Color error = Color(0xFFF87171);
  static const Color textPrimary = Color(0xFF17346A);
  static const Color textSecondary = Color(0xFF63789A);

  static ThemeData darkTheme() {
    final textTheme = GoogleFonts.dmSansTextTheme(ThemeData.light().textTheme).apply(
      bodyColor: textPrimary,
      displayColor: textPrimary,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: background,
      textTheme: textTheme,
      colorScheme: const ColorScheme.light(
        primary: secondaryAccent,
        secondary: secondaryAccent,
        surface: surface,
        error: error,
        onPrimary: Colors.white,
        onSecondary: Colors.white,
        onSurface: textPrimary,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        foregroundColor: textPrimary,
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: error,
        contentTextStyle: textTheme.bodyMedium?.copyWith(color: Colors.white),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: const Color(0xFFFFFFFF),
        labelStyle: const TextStyle(color: textSecondary),
        contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: Color(0xFFD4DCEA)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: secondaryAccent),
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
        ),
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: const BorderSide(color: Color(0xFFDCE4F1)),
        ),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: const Color(0xFFF7F9FD),
        disabledColor: const Color(0xFFF0F4FA),
        selectedColor: accent.withOpacity(0.16),
        secondarySelectedColor: secondaryAccent.withOpacity(0.18),
        side: const BorderSide(color: Color(0xFFDCE4F1)),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
        labelStyle: (textTheme.bodyMedium ?? const TextStyle()).copyWith(color: textPrimary),
        secondaryLabelStyle: (textTheme.bodyMedium ?? const TextStyle()).copyWith(color: textPrimary),
        brightness: Brightness.light,
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      ),
    );
  }
}
