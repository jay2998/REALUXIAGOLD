// ignore: deprecated_member_use
import 'package:flutter/material.dart';

/// Renders the official authentic WhatsApp logo using CustomPainter.
class WhatsAppIcon extends StatelessWidget {
  final double size;
  final Color color;
  final bool showBackgroundBubble;
  final Color backgroundColor;

  const WhatsAppIcon({
    super.key,
    this.size = 24.0,
    this.color = Colors.white,
    this.showBackgroundBubble = false,
    this.backgroundColor = const Color(0xFF25D366),
  });

  /// Full colored official WhatsApp emblem (Green bubble with white phone handset).
  const WhatsAppIcon.official({
    super.key,
    this.size = 24.0,
  })  : color = Colors.white,
        showBackgroundBubble = true,
        backgroundColor = const Color(0xFF25D366);

  @override
  Widget build(BuildContext context) {
    if (showBackgroundBubble) {
      return Container(
        width: size,
        height: size,
        padding: EdgeInsets.all(size * 0.15),
        decoration: BoxDecoration(
          color: backgroundColor,
          shape: BoxShape.circle,
        ),
        child: CustomPaint(
          size: Size(size, size),
          painter: _WhatsAppPhonePainter(color: color),
        ),
      );
    }

    return CustomPaint(
      size: Size(size, size),
      painter: _WhatsAppFullPainter(color: color),
    );
  }
}

/// Draws the full WhatsApp speech bubble + phone receiver silhouette.
class _WhatsAppFullPainter extends CustomPainter {
  final Color color;
  _WhatsAppFullPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / 24.0;
    canvas.scale(scale, scale);

    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill
      ..isAntiAlias = true;

    // Outer speech bubble with bottom-left tail
    final bubblePath = Path()
      ..moveTo(12.04, 2.0)
      ..cubicTo(6.52, 2.0, 2.04, 6.48, 2.04, 12.0)
      ..cubicTo(2.04, 13.76, 2.5, 15.42, 3.3, 16.86)
      ..lineTo(2.0, 22.0)
      ..lineTo(7.28, 20.62)
      ..cubicTo(8.68, 21.38, 10.3, 21.82, 12.04, 21.82)
      ..cubicTo(17.56, 21.82, 22.04, 17.34, 22.04, 11.82)
      ..cubicTo(22.04, 6.48, 17.56, 2.0, 12.04, 2.0)
      ..close();

    canvas.drawPath(bubblePath, paint);

    // Cutout inner phone receiver (transparent path)
    final phonePath = Path()
      ..moveTo(17.47, 14.38)
      ..cubicTo(17.18, 14.23, 15.74, 13.52, 15.47, 13.43)
      ..cubicTo(15.2, 13.33, 15.01, 13.28, 14.82, 13.57)
      ..cubicTo(14.63, 13.86, 14.08, 14.51, 13.91, 14.7)
      ..cubicTo(13.74, 14.89, 13.57, 14.92, 13.28, 14.77)
      ..cubicTo(12.99, 14.63, 12.06, 14.32, 10.96, 13.34)
      ..cubicTo(10.1, 12.57, 9.52, 11.62, 9.35, 11.33)
      ..cubicTo(9.18, 11.04, 9.33, 10.89, 9.48, 10.74)
      ..cubicTo(9.61, 10.61, 9.77, 10.4, 9.91, 10.23)
      ..cubicTo(10.05, 10.06, 10.1, 9.94, 10.2, 9.75)
      ..cubicTo(10.3, 9.56, 10.25, 9.39, 10.18, 9.24)
      ..cubicTo(10.11, 9.09, 9.53, 7.66, 9.29, 7.08)
      ..cubicTo(9.06, 6.51, 8.82, 6.59, 8.65, 6.58)
      ..cubicTo(8.5, 6.57, 8.32, 6.57, 8.14, 6.57)
      ..cubicTo(7.96, 6.57, 7.66, 6.64, 7.42, 6.9)
      ..cubicTo(7.18, 7.16, 6.5, 7.8, 6.5, 9.1)
      ..cubicTo(6.5, 10.4, 7.44, 11.66, 7.57, 11.83)
      ..cubicTo(7.7, 12.01, 9.42, 14.66, 12.06, 15.8)
      ..cubicTo(12.69, 16.07, 13.18, 16.23, 13.56, 16.35)
      ..cubicTo(14.19, 16.55, 14.77, 16.52, 15.23, 16.45)
      ..cubicTo(15.74, 16.37, 16.8, 15.8, 17.02, 15.18)
      ..cubicTo(17.24, 14.56, 17.24, 14.03, 17.17, 13.91)
      ..cubicTo(17.1, 13.79, 16.92, 13.72, 16.63, 13.57)
      ..close();

    // Use BlendMode.clear to carve out the handset inside the bubble if drawing white on background,
    // or draw phone handset in white.
    final clearPaint = Paint()..blendMode = BlendMode.clear;
    canvas.saveLayer(const Rect.fromLTWH(0, 0, 24, 24), Paint());
    canvas.drawPath(bubblePath, paint);
    canvas.drawPath(phonePath, clearPaint);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _WhatsAppFullPainter oldDelegate) =>
      oldDelegate.color != color;
}

/// Draws only the inner phone handset.
class _WhatsAppPhonePainter extends CustomPainter {
  final Color color;
  _WhatsAppPhonePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / 24.0;
    canvas.scale(scale, scale);

    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill
      ..isAntiAlias = true;

    final phonePath = Path()
      ..moveTo(17.47, 14.38)
      ..cubicTo(17.18, 14.23, 15.74, 13.52, 15.47, 13.43)
      ..cubicTo(15.2, 13.33, 15.01, 13.28, 14.82, 13.57)
      ..cubicTo(14.63, 13.86, 14.08, 14.51, 13.91, 14.7)
      ..cubicTo(13.74, 14.89, 13.57, 14.92, 13.28, 14.77)
      ..cubicTo(12.99, 14.63, 12.06, 14.32, 10.96, 13.34)
      ..cubicTo(10.1, 12.57, 9.52, 11.62, 9.35, 11.33)
      ..cubicTo(9.18, 11.04, 9.33, 10.89, 9.48, 10.74)
      ..cubicTo(9.61, 10.61, 9.77, 10.4, 9.91, 10.23)
      ..cubicTo(10.05, 10.06, 10.1, 9.94, 10.2, 9.75)
      ..cubicTo(10.3, 9.56, 10.25, 9.39, 10.18, 9.24)
      ..cubicTo(10.11, 9.09, 9.53, 7.66, 9.29, 7.08)
      ..cubicTo(9.06, 6.51, 8.82, 6.59, 8.65, 6.58)
      ..cubicTo(8.5, 6.57, 8.32, 6.57, 8.14, 6.57)
      ..cubicTo(7.96, 6.57, 7.66, 6.64, 7.42, 6.9)
      ..cubicTo(7.18, 7.16, 6.5, 7.8, 6.5, 9.1)
      ..cubicTo(6.5, 10.4, 7.44, 11.66, 7.57, 11.83)
      ..cubicTo(7.7, 12.01, 9.42, 14.66, 12.06, 15.8)
      ..cubicTo(12.69, 16.07, 13.18, 16.23, 13.56, 16.35)
      ..cubicTo(14.19, 16.55, 14.77, 16.52, 15.23, 16.45)
      ..cubicTo(15.74, 16.37, 16.8, 15.8, 17.02, 15.18)
      ..cubicTo(17.24, 14.56, 17.24, 14.03, 17.17, 13.91)
      ..cubicTo(17.1, 13.79, 16.92, 13.72, 16.63, 13.57)
      ..close();

    canvas.drawPath(phonePath, paint);
  }

  @override
  bool shouldRepaint(covariant _WhatsAppPhonePainter oldDelegate) =>
      oldDelegate.color != color;
}
