// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config.dart';
import '../models/property.dart';
import '../services/compare_service.dart';
import '../theme.dart';
import '../widgets/whatsapp_logo.dart';

class PropertyCompareScreen extends StatefulWidget {
  const PropertyCompareScreen({super.key});

  @override
  State<PropertyCompareScreen> createState() => _PropertyCompareScreenState();
}

class _PropertyCompareScreenState extends State<PropertyCompareScreen> {
  @override
  void initState() {
    super.initState();
    CompareService.instance.addListener(_update);
  }

  @override
  void dispose() {
    CompareService.instance.removeListener(_update);
    super.dispose();
  }

  void _update() {
    if (mounted) setState(() {});
  }

  void _openWhatsApp(Property p) {
    final msg = Uri.encodeComponent(
      'Hi Realuxia Gold, I am interested in comparing "${p.title}" '
      '(${Site.formatPrice(p.price)}) at ${p.location}, ${p.city}. Please share details.',
    );
    launchUrl(
      Uri.parse('https://wa.me/${Site.whatsappNumber}?text=$msg'),
      mode: LaunchMode.externalApplication,
    );
  }

  @override
  Widget build(BuildContext context) {
    final list = CompareService.instance.compareList;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Compare Properties'),
        actions: [
          if (list.isNotEmpty)
            IconButton(
              icon: const Icon(Icons.delete_sweep_outlined),
              onPressed: () => CompareService.instance.clear(),
              tooltip: 'Clear Comparison',
            ),
        ],
      ),
      body: list.isEmpty
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(32),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: AppColors.gold.withValues(alpha: 0.12),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.compare_arrows_rounded,
                          size: 48, color: AppColors.goldDark),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'No Properties Selected to Compare',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Tap the scale icon on property cards to select up to 3 properties and compare them side-by-side.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: AppColors.textMuted, fontSize: 13),
                    ),
                  ],
                ),
              ),
            )
          : SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 100),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: list.map((p) => _buildPropertyColumn(p)).toList(),
                ),
              ),
            ),
    );
  }

  Widget _buildPropertyColumn(Property p) {
    final width = MediaQuery.of(context).size.width * 0.72;
    final thumb = p.photoUrls.isNotEmpty ? p.photoUrls.first : p.fallbackImage;

    return Container(
      width: width,
      margin: const EdgeInsets.only(right: 14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.borderLight),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.04),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Image & Remove action
          Stack(
            children: [
              ClipRRect(
                borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
                child: AspectRatio(
                  aspectRatio: 16 / 10,
                  child: Image.network(
                    thumb,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(color: const Color(0xFFE8EAF2)),
                  ),
                ),
              ),
              Positioned(
                top: 8,
                right: 8,
                child: IconButton.filled(
                  icon: const Icon(Icons.close, size: 16),
                  style: IconButton.styleFrom(
                    backgroundColor: Colors.black54,
                    foregroundColor: Colors.white,
                  ),
                  onPressed: () => CompareService.instance.remove(p.id),
                ),
              ),
              Positioned(
                bottom: 8,
                left: 8,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: p.isSale ? AppColors.gold : AppColors.teal,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    p.isSale ? 'FOR SALE' : 'FOR RENT',
                    style: const TextStyle(
                        color: Colors.white, fontSize: 10, fontWeight: FontWeight.w800),
                  ),
                ),
              ),
            ],
          ),

          Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  Site.formatPrice(p.price),
                  style: const TextStyle(
                      color: AppColors.goldDark, fontSize: 20, fontWeight: FontWeight.w900),
                ),
                const SizedBox(height: 4),
                Text(
                  p.title,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                ),
                const SizedBox(height: 14),

                const Divider(color: AppColors.borderLight),
                _rowSpec('City', p.city),
                _rowSpec('Location', p.location),
                _rowSpec('Type', p.isHouse ? 'House' : 'Apartment'),
                _rowSpec('Bedrooms', '${p.beds} Beds'),
                _rowSpec('Bathrooms', '${p.baths} Baths'),
                _rowSpec('Area Size', p.size ?? '—'),
                _rowSpec('Status', p.status),

                const SizedBox(height: 10),
                const Text('Amenities:',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.textMuted)),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: (p.amenities.isEmpty ? ['None listed'] : p.amenities)
                      .map((a) => Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: const Color(0xFFF1F5F9),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Text(a,
                                style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
                          ))
                      .toList(),
                ),

                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: () => _openWhatsApp(p),
                    icon: const WhatsAppIcon(size: 16, color: Colors.white),
                    label: const Text('Enquire', style: TextStyle(fontSize: 13)),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF25D366),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _rowSpec(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
          Expanded(
            child: Text(
              value,
              textAlign: TextAlign.right,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
            ),
          ),
        ],
      ),
    );
  }
}
