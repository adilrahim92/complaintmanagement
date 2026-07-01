import 'package:flutter/material.dart';

class AppBackdrop extends StatelessWidget {
  const AppBackdrop({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(20),
  });

  final Widget child;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            Color(0xFFFDFEFF),
            Color(0xFFF7F8FC),
            Color(0xFFF2F5FB),
          ],
        ),
      ),
      child: Stack(
        children: [
          const Positioned(
            top: -90,
            left: -30,
            child: _GlowOrb(
              size: 220,
              color: Color(0x34F4C53F),
            ),
          ),
          const Positioned(
            top: 120,
            right: -40,
            child: _GlowOrb(
              size: 200,
              color: Color(0x24244FA3),
            ),
          ),
          const Positioned(
            bottom: -70,
            left: 40,
            child: _GlowOrb(
              size: 180,
              color: Color(0x18FFFFFF),
            ),
          ),
          SafeArea(
            child: Padding(
              padding: padding,
              child: child,
            ),
          ),
        ],
      ),
    );
  }
}

class _GlowOrb extends StatelessWidget {
  const _GlowOrb({
    required this.size,
    required this.color,
  });

  final double size;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: RadialGradient(
          colors: [
            color,
            color.withOpacity(0.0),
          ],
        ),
      ),
    );
  }
}
