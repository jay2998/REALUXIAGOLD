/// Shared contact constants for REALUXIA GOLD (view-only platform).
class Site {
  static const String whatsappNumber = '923377486486';
  static const String whatsappDisplay = '+92 337 7486486';
  static const String email = 'declpk@gmail.com';

  static const List<String> majorCities = [
    'Lahore',
    'Islamabad',
    'Karachi',
    'Rawalpindi',
    'Gujranwala',
    'Faisalabad',
    'Multan',
    'Peshawar',
    'Sialkot',
    'Quetta',
  ];

  static const List<String> categories = ['House', 'Apartment', 'Plot', 'Commercial'];

  static String whatsappLink([String? message]) {
    final msg = message ?? 'Hi Realuxia Gold, I have a property enquiry.';
    return 'https://wa.me/$whatsappNumber?text=${Uri.encodeComponent(msg)}';
  }

  static String emailLink([String? subject, String? body]) {
    final s = subject ?? 'Property Enquiry';
    final b = body ?? '';
    return 'mailto:$email?subject=${Uri.encodeComponent(s)}&body=${Uri.encodeComponent(b)}';
  }

  /// Pakistani price formatting: 77,000,000 -> "PKR 7.7 Cr", 16,500,000 -> "PKR 1.65 Cr"
  static String formatPrice(num? price) {
    if (price == null) return '';
    final p = price.toDouble();
    String trim(double v) => v == v.roundToDouble() ? v.toStringAsFixed(0) : v.toStringAsFixed(2).replaceAll(RegExp(r'0+$'), '').replaceAll(RegExp(r'\.$'), '');
    if (p >= 10000000) return 'PKR ${trim(p / 10000000)} Cr';
    if (p >= 100000) return 'PKR ${trim(p / 100000)} Lac';
    return 'PKR ${p.toStringAsFixed(0)}';
  }

  /// Format area with Pakistani units (Marla / Kanal / Sq. Ft.).
  static const double marlaSqft = 272.25;
  static const double kanalMarla = 20;

  static String formatArea(String? size, {int? beds, int? baths, String? city, String? location}) {
    if (size == null || size.trim().isEmpty) return '';
    return size.trim();
  }
}
