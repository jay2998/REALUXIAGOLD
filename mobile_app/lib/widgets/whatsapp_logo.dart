// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Official WhatsApp glyph (simple-icons path) tinted to [color].
/// Use [WhatsAppIcon.official] for the full-color green emblem.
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

  /// Full colored official WhatsApp emblem (green bubble with white glyph).
  const WhatsAppIcon.official({
    super.key,
    this.size = 24.0,
  })  : color = Colors.white,
        showBackgroundBubble = true,
        backgroundColor = const Color(0xFF25D366);

  @override
  Widget build(BuildContext context) {
    final glyph = SvgPicture.asset(
      'assets/icons/whatsapp.svg',
      width: size,
      height: size,
      colorFilter: ColorFilter.mode(color, BlendMode.srcIn),
    );

    if (!showBackgroundBubble) return glyph;

    return Container(
      width: size,
      height: size,
      padding: EdgeInsets.all(size * 0.18),
      decoration: BoxDecoration(
        color: backgroundColor,
        shape: BoxShape.circle,
      ),
      child: glyph,
    );
  }
}
